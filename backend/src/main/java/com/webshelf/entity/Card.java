package com.webshelf.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"customer", "hibernateLazyInitializer", "handler"})
public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Nome do titular é obrigatório")
    private String holderName;

    @NotBlank(message = "Últimos 4 dígitos são obrigatórios")
    @Pattern(regexp = "\\d{4}", message = "Últimos 4 dígitos devem ter 4 números")
    private String lastFourDigits;

    @NotBlank(message = "Bandeira é obrigatória")
    private String brand;

    @NotBlank(message = "Validade é obrigatória")
    @Pattern(regexp = "^(0[1-9]|1[0-2])/\\d{2,4}$", message = "Validade inválida (MM/AA ou MM/AAAA)")
    private String expiryDate;

    @NotBlank(message = "CVV é obrigatório")
    @Pattern(regexp = "\\d{3,4}", message = "CVV deve ter 3 ou 4 dígitos")
    private String cvv;

    private boolean preferred = false;

    @ManyToOne
    @JoinColumn(name = "customer_id")
    private Customer customer;

}
