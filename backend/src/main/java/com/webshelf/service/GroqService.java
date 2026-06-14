package com.webshelf.service;

import com.webshelf.entity.Book;
import com.webshelf.entity.Order;
import com.webshelf.entity.OrderItem;
import com.webshelf.repository.BookRepository;
import com.webshelf.repository.OrderItemRepository;
import com.webshelf.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class GroqService {

    private static final Logger log = LoggerFactory.getLogger(GroqService.class);

    private static final String ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
    private static final String MODEL     = "llama-3.1-8b-instant";

    @Value("${groq.api.key}")
    private String apiKey;

    private final BookRepository      bookRepository;
    private final OrderRepository     orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final RestTemplate        restTemplate = new RestTemplate();

    public GroqService(BookRepository bookRepository, OrderRepository orderRepository, OrderItemRepository orderItemRepository) {
        this.bookRepository      = bookRepository;
        this.orderRepository     = orderRepository;
        this.orderItemRepository = orderItemRepository;
    }

    public String ask(String userMessage, List<Map<String, Object>> history, Long customerId) {
        // Todos os dados são buscados do banco a cada requisição
        List<Book>     books       = bookRepository.findAll().stream().filter(Book::isActive).toList();
        List<Order>    orders      = customerId != null ? orderRepository.findByCustomerId(customerId) : List.of();
        List<Object[]> bestSellers = orderItemRepository.findBestSellers(PageRequest.of(0, 10));

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", buildSystemPrompt(books, orders, bestSellers)));

        if (history != null) {
            for (Map<String, Object> turn : history) {
                String role = turn.get("role") instanceof String r ? r : "";
                String openAiRole = "model".equals(role) ? "assistant" : role;

                String content = "";
                Object partsObj = turn.get("parts");
                if (partsObj instanceof List<?> parts && !parts.isEmpty()) {
                    Object first = parts.get(0);
                    if (first instanceof Map<?, ?> partMap) {
                        Object text = partMap.get("text");
                        content = text != null ? text.toString() : "";
                    }
                }
                if (!content.isBlank()) {
                    messages.add(Map.of("role", openAiRole, "content", content));
                }
            }
        }

        messages.add(Map.of("role", "user", "content", userMessage));

        Map<String, Object> body = new HashMap<>();
        body.put("model", MODEL);
        body.put("messages", messages);
        body.put("temperature", 0.4);
        body.put("max_tokens", 300);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + apiKey);

        try {
            log.info("Groq — cliente: {} | chave: {}", customerId, apiKey != null ? apiKey.substring(0, 8) : "NULL");
            @SuppressWarnings("unchecked")
            Map<String, Object> responseBody = restTemplate.postForObject(
                    ENDPOINT, new HttpEntity<>(body, headers), Map.class
            );
            String reply = extractText(responseBody);
            log.info("Groq OK ({} chars)", reply.length());
            return reply;
        } catch (Exception e) {
            log.error("Erro Groq: {} — {}", e.getClass().getSimpleName(), e.getMessage());
            throw new RuntimeException("Falha na IA: " + e.getMessage(), e);
        }
    }

    @SuppressWarnings("unchecked")
    private String extractText(Map<String, Object> body) {
        List<Map<String, Object>> choices = (List<Map<String, Object>>) body.get("choices");
        if (choices == null || choices.isEmpty())
            throw new RuntimeException("Groq não retornou escolhas");

        Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
        Object content = message.get("content");
        if (content == null) throw new RuntimeException("Resposta vazia do Groq");
        return content.toString().trim();
    }

    private String buildSystemPrompt(List<Book> books, List<Order> orders, List<Object[]> bestSellers) {
        StringBuilder sb = new StringBuilder();
        sb.append("Você é o assistente virtual da WebShelf, uma loja online de quadrinhos, mangás e graphic novels.\n");
        sb.append("IMPORTANTE: Todos os dados abaixo foram consultados em tempo real no banco de dados da loja. ");
        sb.append("Use APENAS esses dados para responder — nunca invente informações.\n\n");

        sb.append("INFORMAÇÕES DA LOJA:\n")
          .append("- Frete grátis acima de R$100. SP Capital: 1-2 dias; outros estados: 3-7 dias.\n")
          .append("- Trocas/devoluções: até 7 dias corridos após recebimento (produto lacrado).\n")
          .append("- Pagamentos: cartão (até 12x), PIX (5% off), cupons de troca, divisão em 2 cartões.\n")
          .append("- Cupons: HERO10 (10% off) e SPIDEY20 (20% off).\n")
          .append("- Fidelidade: Bronze → Silver → Gold → Platinum (Platinum = frete grátis).\n")
          .append("- Pedido mínimo: R$50,00.\n\n");

        // Catálogo com estoque em tempo real
        if (!books.isEmpty()) {
            sb.append("CATÁLOGO ATUAL (dados em tempo real do banco — únicos produtos disponíveis):\n");
            for (int i = 0; i < books.size(); i++) {
                Book b = books.get(i);
                sb.append(i + 1).append(". \"").append(b.getTitle()).append("\"");
                if (b.getAuthor() != null && !b.getAuthor().isBlank())
                    sb.append(" | Autor: ").append(b.getAuthor());
                if (b.getGenre() != null && !b.getGenre().isBlank())
                    sb.append(" | Gênero: ").append(b.getGenre());
                if (b.getPrice() != null)
                    sb.append(" | Preço: R$").append(
                        b.getPrice().setScale(2, java.math.RoundingMode.HALF_UP)
                                    .toPlainString().replace('.', ','));
                if (b.getStock() != null)
                    sb.append(" | Estoque: ").append(b.getStock()).append(" un.");
                sb.append("\n");
            }
        } else {
            sb.append("CATÁLOGO: temporariamente indisponível.\n");
        }
        sb.append("\n");

        // Ranking de vendas em tempo real
        if (!bestSellers.isEmpty()) {
            sb.append("RANKING DE MAIS VENDIDOS (dados em tempo real do banco):\n");
            for (int i = 0; i < bestSellers.size(); i++) {
                Book b = (Book) bestSellers.get(i)[0];
                Long qty = ((Number) bestSellers.get(i)[1]).longValue();
                sb.append(i + 1).append("º - \"").append(b.getTitle()).append("\"")
                  .append(" | ").append(qty).append(" unidade(s) vendida(s)\n");
            }
        } else {
            sb.append("RANKING DE MAIS VENDIDOS: nenhuma venda registrada ainda.\n");
        }
        sb.append("\n");

        // Histórico de compras do cliente
        List<String> purchasedTitles = extractPurchasedTitles(orders);
        if (!purchasedTitles.isEmpty()) {
            sb.append("HISTÓRICO DE COMPRAS DO CLIENTE (dados em tempo real do banco):\n");
            purchasedTitles.forEach(t -> sb.append("- \"").append(t).append("\"\n"));
            sb.append("→ Não recomende títulos que o cliente já comprou, a menos que ele peça explicitamente.\n");
            sb.append("→ Use o histórico para inferir o perfil de leitura e sugerir títulos relacionados.\n\n");
        } else {
            sb.append("HISTÓRICO DE COMPRAS: cliente sem compras anteriores ou não identificado.\n\n");
        }

        sb.append("REGRAS (sem exceção):\n")
          .append("1. Responda SOMENTE sobre a WebShelf, seus produtos, pedidos e políticas.\n")
          .append("   Fora desse escopo diga: \"Sou o assistente da WebShelf, focado na loja. Não consigo ajudar com isso.\"\n")
          .append("2. Produto pedido que não esteja no catálogo → diga que não temos esse item. NÃO invente alternativas.\n")
          .append("3. Recomende SOMENTE títulos listados no catálogo acima. Nunca invente títulos, autores ou preços.\n")
          .append("4. Para perguntas sobre estoque, preço ou vendas, use APENAS os dados acima — nunca suponha.\n")
          .append("5. Português brasileiro, tom simpático, máximo 3 frases por resposta.\n");

        return sb.toString();
    }

    private List<String> extractPurchasedTitles(List<Order> orders) {
        Set<String> seen = new LinkedHashSet<>();
        for (Order o : orders) {
            if (o.getItems() == null) continue;
            for (OrderItem item : o.getItems()) {
                String title = item.getBook() != null
                        ? item.getBook().getTitle()
                        : item.getProductTitle();
                if (title != null && !title.isBlank()) seen.add(title);
            }
        }
        return new ArrayList<>(seen);
    }
}
