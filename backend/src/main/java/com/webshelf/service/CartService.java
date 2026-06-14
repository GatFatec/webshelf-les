package com.webshelf.service;

import com.webshelf.entity.Cart;
import com.webshelf.entity.CartItem;
import com.webshelf.entity.Customer;
import com.webshelf.entity.Book;
import com.webshelf.repository.CartRepository;
import com.webshelf.repository.BookRepository;
import com.webshelf.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CustomerRepository customerRepository;
    private final BookRepository bookRepository;

    @Value("${webshelf.cart.max-items}")
    private int maxItems;

    @SuppressWarnings("null")
    public Cart getOrCreateCart(Long customerId) {
        Cart cart = cartRepository.findByCustomerId(customerId);
        if (cart == null) {
            Customer customer = customerRepository.findById(customerId)
                    .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
            cart = new Cart();
            cart.setCustomer(customer);
            cart = cartRepository.save(cart);
        }
        return cart;
    }

    public CartItem addItem(Long customerId, CartItem item) {
        Cart cart = getOrCreateCart(customerId);
        if (item.getQuantity() == null || item.getQuantity() <= 0) {
            throw new RuntimeException("Quantidade do item deve ser maior que zero");
        }

        if (cart.getItems() == null) {
            cart.setItems(new ArrayList<>());
        }

        if (item.getBook() != null && item.getBook().getId() != null) {
            Book book = bookRepository.findById(item.getBook().getId())
                    .orElseThrow(() -> new RuntimeException("Livro nao encontrado"));
            item.setBook(book);
            if (item.getPrice() == null) {
                item.setPrice(book.getPrice());
            }
        }

        if (cart.getItems().size() >= maxItems) {
            throw new RuntimeException("Limite máximo de itens no carrinho atingido");
        }
        item.setCart(cart);
        cart.getItems().add(item);
        cartRepository.save(cart);
        return item;
    }

    public List<CartItem> getCartItems(Long customerId) {
        Cart cart = getOrCreateCart(customerId);
        return cart.getItems();
    }
}