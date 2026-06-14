package com.webshelf.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "orders")
@JsonIgnoreProperties({"customer", "hibernateLazyInitializer", "handler"})
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "customer_id")
    private Customer customer;

    /** Subtotal dos itens antes do desconto */
    private BigDecimal subtotal;

    /** Valor do desconto aplicado (0 se nenhum cupom) */
    @Column(name = "discount_amount")
    private BigDecimal discountAmount;

    /** Custo do frete */
    @Column(name = "shipping_cost")
    private BigDecimal shippingCost;

    /** Total final = subtotal - discountAmount + shippingCost */
    private BigDecimal total;

    private String status;

    /** Cupom utilizado na compra */
    @Column(name = "coupon_code")
    private String couponCode;

    /** Endereço de entrega selecionado */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "delivery_address_id")
    private Address deliveryAddress;

    /** Método de pagamento: CREDIT_CARD, PIX, EXCHANGE_COUPON */
    @Column(name = "payment_method")
    private String paymentMethod;

    /** Bandeira do cartão principal */
    @Column(name = "card_brand")
    private String cardBrand;

    /** Valor cobrado no cartão principal */
    @Column(name = "first_card_amount")
    private BigDecimal firstCardAmount;

    /** Bandeira do segundo cartão */
    @Column(name = "second_card_brand")
    private String secondCardBrand;

    /** Valor cobrado no segundo cartão */
    @Column(name = "second_card_amount")
    private BigDecimal secondCardAmount;

    @Column(name = "delivered_at")
    private LocalDateTime deliveredAt;

    @Column(name = "return_allowed_until")
    private LocalDateTime returnAllowedUntil;

    /** Data prevista de entrega do pedido */
    @Column(name = "estimated_delivery_date")
    private LocalDateTime estimatedDeliveryDate;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
    private List<OrderItem> items;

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
