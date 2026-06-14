package com.webshelf.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderCreateDTO {

    @NotEmpty(message = "Pelo menos um item é obrigatório")
    @Valid
    private List<OrderItemDTO> items;

    private String couponCode;

    private BigDecimal discountAmount;

    @NotNull(message = "Endereço de entrega é obrigatório")
    private Long deliveryAddressId;

    @NotBlank(message = "Método de pagamento é obrigatório")
    @Pattern(regexp = "CREDIT_CARD|PIX|EXCHANGE_COUPON", message = "Método de pagamento inválido")
    private String paymentMethod;

    private String cardBrand;

    @DecimalMin(value = "0.01", message = "Valor do cartão deve ser maior que 0")
    private BigDecimal firstCardAmount;

    private String secondCardBrand;

    private BigDecimal secondCardAmount;

    private BigDecimal shippingCost;

    /** Data prevista de entrega do pedido (padrão: 06/10/2025) */
    private String estimatedDeliveryDate;
}
