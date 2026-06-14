package com.webshelf.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5500", "http://localhost:5500"}, allowCredentials = "true")
public class AdminController {

    private static final String ADMIN_PASSWORD = "webshelf";
    private static final String ADMIN_SESSION_KEY = "admin_authenticated";

    @Autowired
    private JdbcTemplate jdbc;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request, HttpSession session) {
        String password = request.get("password");

        if (password == null || password.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("error", "Senha é obrigatória"));
        }

        if (!password.equals(ADMIN_PASSWORD)) {
            return ResponseEntity.status(401).body(Map.of("error", "Senha de admin incorreta"));
        }

        session.setAttribute(ADMIN_SESSION_KEY, true);
        return ResponseEntity.ok(Map.of("message", "Login de admin bem-sucedido"));
    }

    @GetMapping("/verify")
    public ResponseEntity<?> verify(HttpSession session) {
        if (isAdminAuth(session)) {
            return ResponseEntity.ok(Map.of("authenticated", true));
        }
        return ResponseEntity.status(401).body(Map.of("error", "Sessão de admin não autenticada"));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {
        session.removeAttribute(ADMIN_SESSION_KEY);
        return ResponseEntity.ok(Map.of("message", "Logout realizado com sucesso"));
    }

    // ── Vendas por categoria (gráfico de linhas) ─────────────────────────────

    @GetMapping("/sales-by-category")
    public ResponseEntity<?> salesByCategory(
            @RequestParam(defaultValue = "") String from,
            @RequestParam(defaultValue = "") String to,
            HttpSession session) {

        if (!isAdminAuth(session)) return unauthorized();

        LocalDateTime fromDt = parseMonthStart(from, LocalDate.now().minusMonths(13));
        LocalDateTime toDt   = parseMonthEnd(to, LocalDate.now());

        // Consulta com granularidade de livro para montar breakdown no tooltip
        String sql =
            "SELECT TO_CHAR(o.created_at, 'YYYY-MM') AS month, " +
            "       b.category, " +
            "       b.title, " +
            "       CAST(SUM(oi.quantity) AS int) AS units " +
            "FROM orders o " +
            "JOIN order_item oi ON oi.order_id = o.id " +
            "JOIN book b ON b.id = oi.book_id " +
            "WHERE o.created_at >= ? AND o.created_at <= ? " +
            "GROUP BY TO_CHAR(o.created_at, 'YYYY-MM'), b.category, b.title " +
            "ORDER BY 1, 2, 4 DESC";

        List<Map<String, Object>> rows = jdbc.queryForList(sql, fromDt, toDt);

        LinkedHashSet<String> monthSet = new LinkedHashSet<>();
        LinkedHashSet<String> catSet   = new LinkedHashSet<>();
        // grid: month -> category -> total units
        Map<String, Map<String, Integer>> grid = new LinkedHashMap<>();
        // bookGrid: category -> month -> List<{title, units}>
        Map<String, Map<String, List<Map<String, Object>>>> bookGrid = new LinkedHashMap<>();

        for (Map<String, Object> row : rows) {
            String month = (String) row.get("month");
            String cat   = (String) row.get("category");
            String title = (String) row.get("title");
            int units    = ((Number) row.get("units")).intValue();

            monthSet.add(month);
            catSet.add(cat);
            grid.computeIfAbsent(month, k -> new LinkedHashMap<>())
                .merge(cat, units, Integer::sum);

            Map<String, Object> bookEntry = new LinkedHashMap<>();
            bookEntry.put("title", title);
            bookEntry.put("units", units);
            bookGrid.computeIfAbsent(cat, k -> new LinkedHashMap<>())
                    .computeIfAbsent(month, k -> new ArrayList<>())
                    .add(bookEntry);
        }

        List<String> months     = new ArrayList<>(monthSet);
        List<String> categories = new ArrayList<>(catSet);

        List<Map<String, Object>> series = categories.stream().map(cat -> {
            List<Integer> data = months.stream()
                .map(m -> grid.getOrDefault(m, Collections.emptyMap()).getOrDefault(cat, 0))
                .collect(Collectors.toList());
            Map<String, Object> s = new LinkedHashMap<>();
            s.put("category", cat);
            s.put("data", data);
            s.put("booksByMonth", bookGrid.getOrDefault(cat, Collections.emptyMap()));
            return s;
        }).collect(Collectors.toList());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("months",     months);
        response.put("categories", categories);
        response.put("series",     series);

        return ResponseEntity.ok(response);
    }

    // ── Dashboard KPIs (receita, pedidos, clientes, ticket, top produtos/clientes) ──

    @GetMapping("/dashboard-kpis")
    public ResponseEntity<?> dashboardKpis(
            @RequestParam(defaultValue = "") String from,
            @RequestParam(defaultValue = "") String to,
            HttpSession session) {

        if (!isAdminAuth(session)) return unauthorized();

        LocalDateTime fromDt = parseMonthStart(from, LocalDate.now().minusMonths(13));
        LocalDateTime toDt   = parseMonthEnd(to, LocalDate.now());

        // KPIs gerais
        String kpiSql =
            "SELECT COUNT(*) AS orders, " +
            "       COALESCE(SUM(o.total), 0) AS revenue, " +
            "       COUNT(DISTINCT o.customer_id) AS active_customers " +
            "FROM orders o " +
            "WHERE o.created_at >= ? AND o.created_at <= ?";
        Map<String, Object> kpiRow = jdbc.queryForMap(kpiSql, fromDt, toDt);

        long   orders   = ((Number) kpiRow.get("orders")).longValue();
        double revenue  = ((Number) kpiRow.get("revenue")).doubleValue();
        long   activeCust = ((Number) kpiRow.get("active_customers")).longValue();
        double avgTicket  = orders > 0 ? revenue / orders : 0;

        // Top 5 produtos por unidades vendidas
        String prodSql =
            "SELECT b.title, " +
            "       CAST(SUM(oi.quantity) AS int) AS sales, " +
            "       CAST(SUM(oi.quantity * oi.price) AS numeric(12,2)) AS revenue " +
            "FROM orders o " +
            "JOIN order_item oi ON oi.order_id = o.id " +
            "JOIN book b ON b.id = oi.book_id " +
            "WHERE o.created_at >= ? AND o.created_at <= ? " +
            "GROUP BY b.title " +
            "ORDER BY sales DESC " +
            "LIMIT 5";
        List<Map<String, Object>> topProducts = jdbc.queryForList(prodSql, fromDt, toDt);

        // Top 5 clientes por valor gasto
        String custSql =
            "SELECT c.name, c.email, " +
            "       COUNT(DISTINCT o.id) AS orders, " +
            "       CAST(SUM(o.total) AS numeric(12,2)) AS spent " +
            "FROM orders o " +
            "JOIN customer c ON c.id = o.customer_id " +
            "WHERE o.created_at >= ? AND o.created_at <= ? " +
            "GROUP BY c.id, c.name, c.email " +
            "ORDER BY spent DESC " +
            "LIMIT 5";
        List<Map<String, Object>> topCustomers = jdbc.queryForList(custSql, fromDt, toDt);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("revenue",         Math.round(revenue * 100.0) / 100.0);
        response.put("orders",          orders);
        response.put("activeCustomers", activeCust);
        response.put("avgTicket",       Math.round(avgTicket * 100.0) / 100.0);
        response.put("topProducts",     topProducts);
        response.put("topCustomers",    topCustomers);

        return ResponseEntity.ok(response);
    }

    // ── Export CSV para Power BI ──────────────────────────────────────────────

    @GetMapping("/sales-export.csv")
    public ResponseEntity<String> salesExportCsv(
            @RequestParam(defaultValue = "") String from,
            @RequestParam(defaultValue = "") String to,
            HttpSession session) {

        if (!isAdminAuth(session)) {
            return ResponseEntity.status(401).body("Não autorizado");
        }

        LocalDateTime fromDt = parseMonthStart(from, LocalDate.now().minusMonths(13));
        LocalDateTime toDt   = parseMonthEnd(to, LocalDate.now());

        String sql =
            "SELECT TO_CHAR(o.created_at, 'YYYY-MM') AS month, " +
            "       b.category, " +
            "       CAST(SUM(oi.quantity) AS int) AS units, " +
            "       CAST(SUM(oi.quantity * oi.price) AS numeric(12,2)) AS revenue " +
            "FROM orders o " +
            "JOIN order_item oi ON oi.order_id = o.id " +
            "JOIN book b ON b.id = oi.book_id " +
            "WHERE o.created_at >= ? AND o.created_at <= ? " +
            "GROUP BY TO_CHAR(o.created_at, 'YYYY-MM'), b.category " +
            "ORDER BY 1, 2";

        List<Map<String, Object>> rows = jdbc.queryForList(sql, fromDt, toDt);

        StringBuilder csv = new StringBuilder("﻿"); // BOM UTF-8 para Excel
        csv.append("Mes,Categoria,Unidades Vendidas,Receita (R$)\n");
        for (Map<String, Object> row : rows) {
            csv.append(row.get("month")).append(",")
               .append('"').append(row.get("category")).append('"').append(",")
               .append(row.get("units")).append(",")
               .append(row.get("revenue")).append("\n");
        }

        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"vendas-por-categoria.csv\"")
            .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
            .body(csv.toString());
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private boolean isAdminAuth(HttpSession session) {
        Boolean auth = (Boolean) session.getAttribute(ADMIN_SESSION_KEY);
        return Boolean.TRUE.equals(auth);
    }

    private ResponseEntity<?> unauthorized() {
        return ResponseEntity.status(401).body(Map.of("error", "Não autorizado"));
    }

    private LocalDateTime parseMonthStart(String ym, LocalDate fallback) {
        if (ym == null || ym.isBlank()) return fallback.withDayOfMonth(1).atStartOfDay();
        try {
            return LocalDate.parse(ym + "-01").atStartOfDay();
        } catch (DateTimeParseException e) {
            return fallback.withDayOfMonth(1).atStartOfDay();
        }
    }

    private LocalDateTime parseMonthEnd(String ym, LocalDate fallback) {
        LocalDate base;
        if (ym == null || ym.isBlank()) {
            base = fallback;
        } else {
            try {
                base = LocalDate.parse(ym + "-01");
            } catch (DateTimeParseException e) {
                base = fallback;
            }
        }
        return base.plusMonths(1).withDayOfMonth(1).atStartOfDay().minusSeconds(1);
    }
}
