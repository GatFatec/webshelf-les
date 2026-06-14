package com.webshelf.controller;

import com.webshelf.dto.OrderCreateDTO;
import com.webshelf.entity.Order;
import com.webshelf.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5500", "http://localhost:5500"})
@RequiredArgsConstructor
@Validated
public class OrderController {

    private final OrderService orderService;

    @GetMapping
    public ResponseEntity<?> listAll() {
        try {
            List<Order> orders = orderService.listAll();
            List<Map<String, Object>> payload = orders.stream().map(o -> {
                Map<String, Object> m = new java.util.HashMap<>();
                m.put("id", o.getId());
                m.put("createdAt", o.getCreatedAt());
                m.put("status", o.getStatus());
                m.put("total", o.getTotal());
                m.put("paymentMethod", o.getPaymentMethod());
                m.put("customerName", o.getCustomer() != null ? o.getCustomer().getName() : null);
                m.put("customerId", o.getCustomer() != null ? o.getCustomer().getId() : null);
                return m;
            }).collect(Collectors.toList());
            return ResponseEntity.ok(payload);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("erro", e.getMessage()));
        }
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<?> listByCustomer(@PathVariable Long customerId) {
        try {
            List<Order> orders = orderService.listByCustomer(customerId);
            List<Map<String, Object>> payload = orders.stream().map(o -> {
                Map<String, Object> m = new java.util.HashMap<>();
                m.put("id", o.getId());
                m.put("createdAt", o.getCreatedAt());
                m.put("status", o.getStatus());
                m.put("total", o.getTotal());
                m.put("subtotal", o.getSubtotal());
                m.put("discountAmount", o.getDiscountAmount());
                m.put("shippingCost", o.getShippingCost());
                m.put("paymentMethod", o.getPaymentMethod());
                m.put("cardBrand", o.getCardBrand());
                m.put("firstCardAmount", o.getFirstCardAmount());
                m.put("secondCardBrand", o.getSecondCardBrand());
                m.put("secondCardAmount", o.getSecondCardAmount());
                m.put("couponCode", o.getCouponCode());
                m.put("estimatedDeliveryDate", o.getEstimatedDeliveryDate() != null
                        ? o.getEstimatedDeliveryDate().format(java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy"))
                        : null);
                m.put("deliveryAddress", o.getDeliveryAddress());
                m.put("items", o.getItems() == null ? List.of() : o.getItems().stream().map(i -> Map.of(
                    "quantity", i.getQuantity(),
                    "price", i.getPrice(),
                    "title", i.getProductTitle() != null && !i.getProductTitle().isBlank()
                            ? i.getProductTitle()
                            : (i.getBook() != null ? i.getBook().getTitle() : "Item")
                )).collect(Collectors.toList()));
                return m;
            }).collect(Collectors.toList());
            return ResponseEntity.ok(payload);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                    Map.of("erro", e.getMessage())
            );
        }
    }

    @PostMapping("/{customerId}")
    public ResponseEntity<?> createOrder(@PathVariable Long customerId,
                                         @Valid @RequestBody OrderCreateDTO dto) {
        try {
            Order order = orderService.createOrder(customerId, dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(order);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @PutMapping("/{orderId}/complete")
    public ResponseEntity<?> completeOrder(@PathVariable Long orderId) {
        try {
            Order order = orderService.completeOrder(orderId);
            return ResponseEntity.ok(order);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @PatchMapping("/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long orderId, @RequestBody Map<String, String> payload) {
        try {
            String status = payload == null ? null : payload.get("status");
            Order order = orderService.updateOrderStatus(orderId, status);
            return ResponseEntity.ok(order);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @PostMapping("/{orderId}/return")
    public ResponseEntity<?> requestReturn(@PathVariable Long orderId) {
        try {
            Order order = orderService.requestReturn(orderId);
            return ResponseEntity.ok(order);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @GetMapping("/{orderId}/can-return")
    public ResponseEntity<?> canRequestReturn(@PathVariable Long orderId) {
        try {
            boolean canReturn = orderService.canRequestReturn(orderId);
            return ResponseEntity.ok(Map.of("canReturn", canReturn));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                Map.of("erro", e.getMessage())
            );
        }
    }
}
