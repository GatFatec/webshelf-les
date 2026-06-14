package com.webshelf.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Título é obrigatório")
    private String title;

    @NotBlank(message = "Autor é obrigatório")
    private String author;

    @NotBlank(message = "ISBN é obrigatório")
    private String isbn;

    private String coverUrl;
    private String badge;
    private String genre;
    private BigDecimal originalPrice;
    private String publisher; // Editora (RN0011)
    private Integer publicationYear; // Ano (RN0011)
    private Integer pages; // Páginas (RN0011)
    private String synopsis; // Sinopse (RN0011)
    private String dimensions; // Dimensões (RN0011) ex: 15x21cm
    private String barcode; // Código de barras (RN0011)
    private String edition; // Edição (RN0011)

    // Categoria será implementada com ManyToMany (Future)
    private String category;

    // Grupo de precificação (RN0011)
    private String pricingGroup;

    @NotNull(message = "Preço é obrigatório")
    private BigDecimal price;

    private Integer stock;
    private Integer minStockLevel;

    @Column(nullable = false, columnDefinition = "boolean default true")
    private boolean active = true;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}