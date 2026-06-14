package com.webshelf.controller;

import com.webshelf.entity.CartItem;
import com.webshelf.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5500", "http://localhost:5500"})
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @PostMapping("/{customerId}/add")
    public ResponseEntity<?> addItem(@PathVariable Long customerId, @RequestBody CartItem item) {
        try {
            CartItem saved = cartService.addItem(customerId, item);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @GetMapping("/{customerId}")
    public ResponseEntity<?> getCart(@PathVariable Long customerId) {
        try {
            List<CartItem> items = cartService.getCartItems(customerId);
            return ResponseEntity.ok(items);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                Map.of("erro", e.getMessage())
            );
        }
    }
}