package com.webshelf.service;

import com.webshelf.entity.Book;
import com.webshelf.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class StockService {

    private final BookRepository bookRepository;

    @Value("${webshelf.stock.min-level}")
    private int minStockLevel;

    public void checkAndNotifyLowStock(Book book) {
        if (book.getStock() <= minStockLevel) {
            // Log or send notification
            System.out.println("ALERTA: Estoque baixo para livro " + book.getTitle() + " - Quantidade: " + book.getStock());
            // In a real app, send email or integrate with notification service
        }
    }

    @SuppressWarnings("null")
    public void updateStock(Long bookId, int quantity) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Livro não encontrado"));
        book.setStock(book.getStock() - quantity);
        bookRepository.save(book);
        checkAndNotifyLowStock(book);
    }
}