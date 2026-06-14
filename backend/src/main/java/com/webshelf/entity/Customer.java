package com.webshelf.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String uniqueCode;

    @NotBlank
    private String name;

    @Email
    @Column(unique = true)
    private String email;

    @Column(unique = true)
    private String cpf;

    private String phoneType; // CELULAR, FIXO
    private String phoneDdd;
    private String phoneNumber;

    private String password;

    private boolean active = true;
    private boolean blocked = false;

    private String rank; // BRONZE, SILVER, GOLD, PLATINUM

    private Integer rankingDiscount = 0; // Desconto associado ao rank

    @Column(nullable = false)
    private BigDecimal balance = BigDecimal.ZERO;

    @Column(columnDefinition = "TEXT")
    private String avatarPhoto;

    @Column(columnDefinition = "TEXT")
    private String profileBannerPhoto;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private String createdBy;

    private String updatedBy;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        this.createdBy = "system";
        this.updatedBy = "system";
        if (this.balance == null) {
            this.balance = BigDecimal.ZERO;
        }
        if (this.id != null) {
            this.uniqueCode = "CUST" + String.format("%04d", this.id);
        }
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
        this.updatedBy = "system";
    }

}