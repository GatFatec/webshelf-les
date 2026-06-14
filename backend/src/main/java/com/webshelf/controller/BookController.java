package com.webshelf.controller;

import com.webshelf.entity.Book;
import com.webshelf.repository.BookRepository;
import com.webshelf.repository.OrderItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/books")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5500", "http://localhost:5500"})
@RequiredArgsConstructor
public class BookController {

    private final BookRepository bookRepository;
    private final OrderItemRepository orderItemRepository;

    @GetMapping("/best-sellers")
    public ResponseEntity<?> bestSellers(@RequestParam(defaultValue = "5") int limit) {
        List<Object[]> rows = orderItemRepository.findBestSellers(PageRequest.of(0, limit));
        List<Map<String, Object>> result = rows.stream().map(row -> {
            Book book = (Book) row[0];
            Long soldQty = (Long) row[1];
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", book.getId());
            m.put("title", book.getTitle());
            m.put("author", book.getAuthor());
            m.put("price", book.getPrice());
            m.put("coverUrl", book.getCoverUrl());
            m.put("badge", book.getBadge());
            m.put("category", book.getCategory());
            m.put("synopsis", book.getSynopsis());
            m.put("pages", book.getPages());
            m.put("publicationYear", book.getPublicationYear());
            m.put("soldQty", soldQty);
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping
    public ResponseEntity<List<Book>> listBooks(@RequestParam(required = false) String title,
                                                @RequestParam(required = false) String author,
                                                @RequestParam(required = false) String isbn) {
        List<Book> books = bookRepository.findAll();

        if (title != null && !title.isBlank()) {
            String normalized = title.toLowerCase(Locale.ROOT);
            books = books.stream()
                    .filter(book -> book.getTitle() != null && book.getTitle().toLowerCase(Locale.ROOT).contains(normalized))
                    .collect(Collectors.toList());
        }

        if (author != null && !author.isBlank()) {
            String normalized = author.toLowerCase(Locale.ROOT);
            books = books.stream()
                    .filter(book -> book.getAuthor() != null && book.getAuthor().toLowerCase(Locale.ROOT).contains(normalized))
                    .collect(Collectors.toList());
        }

        if (isbn != null && !isbn.isBlank()) {
            books = books.stream()
                    .filter(book -> book.getIsbn() != null && book.getIsbn().contains(isbn))
                    .collect(Collectors.toList());
        }

        return ResponseEntity.ok(books);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Book> getBook(@PathVariable Long id) {
        return bookRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Book> createBook(@RequestBody Book book) {
        book.setActive(true);
        Book saved = bookRepository.save(book);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateBook(@PathVariable Long id, @RequestBody Book book) {
        Book existing = bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Livro não encontrado"));

        existing.setTitle(book.getTitle());
        existing.setAuthor(book.getAuthor());
        existing.setIsbn(book.getIsbn());
        existing.setPublisher(book.getPublisher());
        existing.setPublicationYear(book.getPublicationYear());
        existing.setPages(book.getPages());
        existing.setSynopsis(book.getSynopsis());
        existing.setDimensions(book.getDimensions());
        existing.setBarcode(book.getBarcode());
        existing.setEdition(book.getEdition());
        existing.setCategory(book.getCategory());
        existing.setPricingGroup(book.getPricingGroup());
        existing.setPrice(book.getPrice());
        existing.setStock(book.getStock());
        existing.setMinStockLevel(book.getMinStockLevel());
        existing.setActive(book.isActive());

        return ResponseEntity.ok(bookRepository.save(existing));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateBookStatus(@PathVariable Long id,
                                              @RequestBody(required = false) Map<String, String> payload) {
        Book existing = bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Livro não encontrado"));

        if (payload != null && payload.containsKey("status")) {
            String status = payload.get("status").trim();
            if ("ATIVO".equalsIgnoreCase(status)) {
                existing.setActive(true);
            } else if ("INATIVO".equalsIgnoreCase(status)) {
                existing.setActive(false);
            } else {
                return ResponseEntity.badRequest().body(Map.of("erro", "Status inválido"));
            }
        } else {
            existing.setActive(!existing.isActive());
        }

        return ResponseEntity.ok(bookRepository.save(existing));
    }
}