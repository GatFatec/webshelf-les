package com.webshelf.repository;

import com.webshelf.entity.OrderItem;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    @Query("SELECT oi.book, SUM(oi.quantity) FROM OrderItem oi WHERE oi.book IS NOT NULL GROUP BY oi.book ORDER BY SUM(oi.quantity) DESC")
    List<Object[]> findBestSellers(Pageable pageable);
}
