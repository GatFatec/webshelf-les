package com.webshelf.service;

import com.webshelf.dto.OrderCreateDTO;
import com.webshelf.dto.OrderItemDTO;
import com.webshelf.entity.*;
import com.webshelf.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CustomerRepository customerRepository;
    private final BookRepository bookRepository;
    private final AddressRepository addressRepository;
    private final CouponService couponService;
    private final CustomerService customerService;

    @Value("${webshelf.return.timehours}")
    private int returnTimeHours;

    @Value("${webshelf.order.min-value}")
    private BigDecimal minOrderValue;

    @Transactional(rollbackFor = RuntimeException.class)
    public Order createOrder(Long customerId, OrderCreateDTO dto) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));

        if (customerService.isCpfBloqueado(customer.getCpf())) {
            throw new RuntimeException("CPF bloqueado para compras");
        }

        if (dto.getItems() == null || dto.getItems().isEmpty()) {
            throw new RuntimeException("Nenhum item informado para o pedido");
        }

        List<OrderItem> items = new ArrayList<>();
        for (OrderItemDTO itemDto : dto.getItems()) {
            Book book = itemDto.getBookId() != null
                    ? bookRepository.findById(itemDto.getBookId()).orElse(null)
                    : null;

            if (book != null && (book.getStock() == null || book.getStock() < itemDto.getQuantity())) {
                throw new RuntimeException("Estoque insuficiente para o livro: " +
                    (book.getTitle() != null ? book.getTitle() : "ID " + itemDto.getBookId()));
            }

            OrderItem item = new OrderItem();
            item.setBook(book);
            item.setProductTitle(
                itemDto.getTitle() != null && !itemDto.getTitle().isBlank()
                    ? itemDto.getTitle()
                    : (book != null ? book.getTitle() : "Item")
            );
            item.setQuantity(itemDto.getQuantity());
            item.setPrice(itemDto.getPrice());
            items.add(item);
        }

        BigDecimal subtotal = items.stream()
                .map(item -> item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Address deliveryAddress = resolveDeliveryAddress(customerId, dto.getDeliveryAddressId());
        BigDecimal shippingCost = calculateShippingCost(deliveryAddress, subtotal);
        BigDecimal grossTotal = subtotal.add(shippingCost);

        BigDecimal discountAmount = BigDecimal.ZERO;
        BigDecimal exchangeCreditAmount = BigDecimal.ZERO;
        Coupon coupon = null;
        if (dto.getCouponCode() != null && !dto.getCouponCode().isBlank()) {
            String expectedType = "EXCHANGE_COUPON".equalsIgnoreCase(dto.getPaymentMethod()) ? "EXCHANGE" : null;
            coupon = couponService.validateCoupon(dto.getCouponCode(), customerId, expectedType);
            if (coupon != null && "EXCHANGE".equalsIgnoreCase(coupon.getCouponType())) {
                BigDecimal exchangeValue = coupon.getDiscount() != null ? coupon.getDiscount() : BigDecimal.ZERO;
                BigDecimal usedOnOrder = exchangeValue.min(grossTotal);
                discountAmount = usedOnOrder;
                exchangeCreditAmount = exchangeValue.subtract(usedOnOrder);
            } else {
                discountAmount = calculateDiscountAmount(coupon, subtotal, grossTotal);
            }
        } else if (dto.getDiscountAmount() != null) {
            discountAmount = dto.getDiscountAmount();
        }

        if (discountAmount.compareTo(grossTotal) > 0) {
            discountAmount = grossTotal;
        }

        BigDecimal total = grossTotal.subtract(discountAmount);
        if (total.compareTo(BigDecimal.ZERO) < 0) {
            total = BigDecimal.ZERO;
        }

        boolean exchangeCheckout = coupon != null && "EXCHANGE".equalsIgnoreCase(coupon.getCouponType());
        if (!exchangeCheckout && total.compareTo(minOrderValue) < 0) {
            throw new RuntimeException("Valor mínimo do pedido não atingido");
        }

        validatePayment(dto, total, coupon);

        Order order = new Order();
        order.setCustomer(customer);
        order.setSubtotal(subtotal);
        order.setDiscountAmount(discountAmount);
        order.setShippingCost(shippingCost);
        order.setTotal(total);
        order.setStatus("FINALIZADO");
        order.setCouponCode(dto.getCouponCode());
        order.setDeliveryAddress(deliveryAddress);
        order.setPaymentMethod(dto.getPaymentMethod());
        order.setCardBrand(dto.getCardBrand());
        order.setFirstCardAmount(dto.getFirstCardAmount());
        order.setSecondCardBrand(dto.getSecondCardBrand());
        order.setSecondCardAmount(dto.getSecondCardAmount());
        order.setItems(items);
        items.forEach(item -> item.setOrder(order));

        // Define data de entrega prevista (padrão: 06/10/2025)
        setEstimatedDeliveryDate(order, dto.getEstimatedDeliveryDate());

        Order savedOrder = orderRepository.save(order);

        if (coupon != null) {
            couponService.recordCouponUsage(coupon.getId(), customerId);

            if ("EXCHANGE".equalsIgnoreCase(coupon.getCouponType()) && exchangeCreditAmount.compareTo(BigDecimal.ZERO) > 0) {
                customer.setBalance(customer.getBalance().add(exchangeCreditAmount.setScale(2, RoundingMode.HALF_UP)));
                customerRepository.save(customer);
            }
        }

        return savedOrder;
    }

    private Address resolveDeliveryAddress(Long customerId, Long deliveryAddressId) {
        if (deliveryAddressId == null) {
            throw new RuntimeException("Endereco de entrega obrigatorio");
        }

        Address deliveryAddress = addressRepository.findById(deliveryAddressId)
                .orElseThrow(() -> new RuntimeException("Endereco de entrega nao encontrado"));

        if (deliveryAddress.getCustomer() == null || !deliveryAddress.getCustomer().getId().equals(customerId)) {
            throw new RuntimeException("Endereco de entrega nao pertence ao cliente");
        }

        return deliveryAddress;
    }

    private BigDecimal calculateShippingCost(Address address, BigDecimal subtotal) {
        if (subtotal.compareTo(new BigDecimal("100.00")) >= 0) {
            return BigDecimal.ZERO;
        }

        String state = address.getState() == null ? "" : address.getState().trim().toUpperCase();
        return switch (state) {
            case "SP", "RJ", "MG", "ES" -> new BigDecimal("12.90");
            case "PR", "SC", "RS", "DF", "GO", "MS", "MT" -> new BigDecimal("16.90");
            case "BA", "SE", "AL", "PE", "PB", "RN", "CE", "PI", "MA" -> new BigDecimal("21.90");
            case "AM", "PA", "AC", "RO", "RR", "AP", "TO" -> new BigDecimal("24.90");
            default -> new BigDecimal("18.90");
        };
    }

    private BigDecimal calculateDiscountAmount(Coupon coupon, BigDecimal subtotal, BigDecimal grossTotal) {
        if (coupon == null) {
            return BigDecimal.ZERO;
        }

        if (coupon.getMinOrderValue() != null && subtotal.compareTo(coupon.getMinOrderValue()) < 0) {
            throw new RuntimeException("Valor minimo para uso do cupom nao atingido");
        }

        if ("PERCENTAGE".equalsIgnoreCase(coupon.getDiscountType())) {
            return subtotal.multiply(coupon.getDiscount()).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        }

        if ("EXCHANGE".equalsIgnoreCase(coupon.getCouponType())) {
            return coupon.getDiscount() != null ? coupon.getDiscount() : BigDecimal.ZERO;
        }

        return coupon.getDiscount() != null ? coupon.getDiscount() : BigDecimal.ZERO;
    }

    private void validatePayment(OrderCreateDTO dto, BigDecimal total, Coupon coupon) {
        String paymentMethod = dto.getPaymentMethod();
        if (paymentMethod == null || paymentMethod.isBlank()) {
            throw new RuntimeException("Forma de pagamento obrigatoria");
        }

        boolean hasCardAmounts = dto.getFirstCardAmount() != null || dto.getSecondCardAmount() != null;

        if ("EXCHANGE_COUPON".equalsIgnoreCase(paymentMethod)) {
            if (coupon == null || coupon.getCouponType() == null || !"EXCHANGE".equalsIgnoreCase(coupon.getCouponType())) {
                throw new RuntimeException("Cupom de troca obrigatorio para esta forma de pagamento");
            }
            // Se total é 0, cupom de troca cobre tudo - nenhum cartão necessário
            if (total.compareTo(BigDecimal.ZERO) <= 0) {
                return;
            }
            // Se total > 0, cupom não cobre e precisa de cartão
            if (!hasCardAmounts) {
                throw new RuntimeException("Cupom de troca deve quitar o valor total da compra");
            }
        }

        if ("CREDIT_CARD".equalsIgnoreCase(paymentMethod) || "EXCHANGE_COUPON".equalsIgnoreCase(paymentMethod)) {
            if (!hasCardAmounts) {
                if ("EXCHANGE_COUPON".equalsIgnoreCase(paymentMethod) && total.compareTo(BigDecimal.ZERO) > 0) {
                    throw new RuntimeException("Informe cartao quando o cupom de troca nao cobrir o valor total");
                }
                if ("CREDIT_CARD".equalsIgnoreCase(paymentMethod) && total.compareTo(BigDecimal.ZERO) > 0) {
                    dto.setFirstCardAmount(total);
                }
            }

            BigDecimal firstCardAmount = dto.getFirstCardAmount();
            BigDecimal secondCardAmount = dto.getSecondCardAmount();

            if (secondCardAmount != null && dto.getSecondCardBrand() == null) {
                throw new RuntimeException("Bandeira do segundo cartao obrigatoria");
            }

            if (firstCardAmount == null && secondCardAmount == null) {
                return;
            }

            if (secondCardAmount != null) {
                if (firstCardAmount == null) {
                    throw new RuntimeException("Valor do primeiro cartao obrigatorio quando houver segundo cartao");
                }
                BigDecimal cardTotal = firstCardAmount.add(secondCardAmount);
                if (cardTotal.compareTo(total) != 0) {
                    throw new RuntimeException("Soma dos cartoes deve ser igual ao total da compra");
                }
                if (firstCardAmount.compareTo(new BigDecimal("10.00")) < 0 || secondCardAmount.compareTo(new BigDecimal("10.00")) < 0) {
                    throw new RuntimeException("Cada cartao deve ter valor minimo de R$10,00");
                }
            } else if (firstCardAmount != null && firstCardAmount.compareTo(total) != 0) {
                throw new RuntimeException("Valor do cartao deve ser igual ao total da compra");
            }

            // Valida cardBrand apenas se houver cartão a ser usado (firstCardAmount > 0)
            if (firstCardAmount != null && firstCardAmount.compareTo(BigDecimal.ZERO) > 0 && dto.getCardBrand() == null) {
                throw new RuntimeException("Bandeira do cartao obrigatoria");
            }
        }
    }

    @Transactional
    public Order updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Pedido não encontrado"));

        if (status == null || status.isBlank()) {
            throw new RuntimeException("Status obrigatório");
        }

        String currentStatus = order.getStatus();
        String targetStatus = status.trim().toUpperCase();

        switch (targetStatus) {
            case "EM_TRANSPORTE" -> {
                if (!"EM_PROCESSAMENTO".equals(currentStatus) && !"FINALIZADO".equals(currentStatus)) {
                    throw new RuntimeException("Somente pedidos em processamento ou finalizados podem ir para transporte");
                }
                decrementStock(order);
            }
            case "ENTREGUE" -> {
                if (!"EM_TRANSPORTE".equals(currentStatus) && !"EM_PROCESSAMENTO".equals(currentStatus)) {
                    throw new RuntimeException("Somente pedidos em transporte ou em processamento podem ser entregues");
                }
                if ("EM_PROCESSAMENTO".equals(currentStatus)) {
                    decrementStock(order);
                }
                order.setDeliveredAt(LocalDateTime.now());
                order.setReturnAllowedUntil(order.getDeliveredAt().plusHours(returnTimeHours));
                updateCustomerRank(order.getCustomer());
            }
            case "EM_TROCA" -> {
                if (!"ENTREGUE".equals(currentStatus)) {
                    throw new RuntimeException("Troca só pode ser solicitada após entrega");
                }
                if (!canRequestReturn(orderId)) {
                    throw new RuntimeException("Prazo de troca expirado ou não permitido");
                }
            }
            case "TROCA_AUTORIZADA" -> {
                if (!"EM_TROCA".equals(currentStatus)) {
                    throw new RuntimeException("Somente pedidos em troca podem ser autorizados");
                }
            }
            case "TROCADO" -> {
                if (!"TROCA_AUTORIZADA".equals(currentStatus)) {
                    throw new RuntimeException("Somente trocas autorizadas podem ser marcadas como trocadas");
                }
                restockOrderItems(order);
                couponService.createExchangeCouponForCustomer(order.getCustomer().getId(), order.getTotal());
            }
            case "TROCA_NEGADA" -> {
                if (!"EM_TROCA".equals(currentStatus) && !"TROCA_AUTORIZADA".equals(currentStatus)) {
                    throw new RuntimeException("Somente pedidos em troca ou com troca autorizada podem ser negados");
                }
            }
            default -> throw new RuntimeException("Status de pedido inválido");
        }

        order.setStatus(targetStatus);
        return orderRepository.save(order);
    }

    @Transactional
    public Order requestReturn(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Pedido não encontrado"));

        if (!"ENTREGUE".equals(order.getStatus())) {
            throw new RuntimeException("A troca só pode ser solicitada após a entrega");
        }
        if (order.getReturnAllowedUntil() == null || LocalDateTime.now().isAfter(order.getReturnAllowedUntil())) {
            throw new RuntimeException("Prazo de troca esgotado");
        }
        order.setStatus("EM_TROCA");
        return orderRepository.save(order);
    }

    public Order completeOrder(Long orderId) {
        return updateOrderStatus(orderId, "ENTREGUE");
    }

    public List<Order> listAll() {
        List<Order> orders = orderRepository.findAll();
        orders.sort(Comparator.comparing(Order::getCreatedAt).reversed());
        return orders;
    }

    public List<Order> listByCustomer(Long customerId) {
        customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));

        List<Order> orders = orderRepository.findByCustomerId(customerId);
        orders.sort(Comparator.comparing(Order::getCreatedAt).reversed());
        return orders;
    }

    public boolean canRequestReturn(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Pedido não encontrado"));

        return "ENTREGUE".equals(order.getStatus()) &&
               order.getReturnAllowedUntil() != null &&
               LocalDateTime.now().isBefore(order.getReturnAllowedUntil());
    }

    private void decrementStock(Order order) {
        for (OrderItem item : order.getItems()) {
            if (item.getBook() == null) {
                continue;
            }
            Book book = bookRepository.findById(item.getBook().getId())
                    .orElseThrow(() -> new RuntimeException("Livro não encontrado para baixa de estoque"));

            if (book.getStock() == null || book.getStock() < item.getQuantity()) {
                throw new RuntimeException("Estoque insuficiente para o livro: " + book.getTitle());
            }
            book.setStock(book.getStock() - item.getQuantity());
            bookRepository.save(book);
            if (book.getStock() != null && book.getMinStockLevel() != null && book.getStock() <= book.getMinStockLevel()) {
                System.out.println("ALERTA: Estoque baixo/crítico para livro '" + book.getTitle() + "' - Estoque atual: " + book.getStock());
            }
        }
    }

    private void restockOrderItems(Order order) {
        for (OrderItem item : order.getItems()) {
            if (item.getBook() == null) {
                continue;
            }
            Book book = bookRepository.findById(item.getBook().getId())
                    .orElseThrow(() -> new RuntimeException("Livro não encontrado para reentrada em estoque"));
            book.setStock((book.getStock() == null ? 0 : book.getStock()) + item.getQuantity());
            bookRepository.save(book);
        }
    }

    private void updateCustomerRank(Customer customer) {
        List<Order> orders = orderRepository.findByCustomerId(customer.getId());

        BigDecimal totalSpent = orders.stream()
                .filter(o -> "ENTREGUE".equals(o.getStatus()) || "COMPLETED".equals(o.getStatus()))
                .map(Order::getTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        String newRank;
        if (totalSpent.compareTo(new BigDecimal("3000")) >= 0) {
            newRank = "PLATINUM";
        } else if (totalSpent.compareTo(new BigDecimal("1500")) >= 0) {
            newRank = "GOLD";
        } else if (totalSpent.compareTo(new BigDecimal("500")) >= 0) {
            newRank = "SILVER";
        } else {
            newRank = "BRONZE";
        }

        Integer rankingDiscount = switch (newRank) {
            case "PLATINUM" -> 15;
            case "GOLD" -> 10;
            case "SILVER" -> 5;
            default -> 0;
        };

        customer.setRank(newRank);
        customer.setRankingDiscount(rankingDiscount);
        customerRepository.save(customer);
    }

    private void setEstimatedDeliveryDate(Order order, String estimatedDateStr) {
        LocalDateTime estimatedDate;

        if (estimatedDateStr != null && !estimatedDateStr.isBlank()) {
            try {
                // Tenta aceitar formato DD/MM/YYYY
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
                LocalDate date = LocalDate.parse(estimatedDateStr, formatter);
                estimatedDate = date.atStartOfDay();
            } catch (Exception e) {
                // Se falhar, usa a data padrão
                estimatedDate = LocalDate.of(2025, 10, 6).atStartOfDay();
            }
        } else {
            // Data padrão: 06/10/2025
            estimatedDate = LocalDate.of(2025, 10, 6).atStartOfDay();
        }

        order.setEstimatedDeliveryDate(estimatedDate);
    }
}

