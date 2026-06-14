package com.webshelf.service;

import com.webshelf.entity.Coupon;
import com.webshelf.entity.CouponUsage;
import com.webshelf.entity.Customer;
import com.webshelf.repository.CouponRepository;
import com.webshelf.repository.CouponUsageRepository;
import com.webshelf.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CouponService {

    private final CouponRepository couponRepository;
    private final CouponUsageRepository couponUsageRepository;
    private final CustomerRepository customerRepository;

    public Coupon validateCoupon(String code, Long customerId) {
        return validateCoupon(code, customerId, null);
    }

    @Transactional
    public Coupon validateCoupon(String code, Long customerId, String expectedCouponType) {
        Coupon coupon = couponRepository.findByCode(code);
        if (coupon == null) {
            throw new RuntimeException("Cupom não encontrado");
        }

        LocalDateTime now = LocalDateTime.now();
        if (coupon.getValidFrom() != null && now.isBefore(coupon.getValidFrom()) ||
            coupon.getValidTo() != null && now.isAfter(coupon.getValidTo())) {
            throw new RuntimeException("Cupom expirado");
        }

        if (expectedCouponType != null && coupon.getCouponType() != null && !expectedCouponType.equalsIgnoreCase(coupon.getCouponType())) {
            throw new RuntimeException("Cupom incompatível com a forma de pagamento escolhida");
        }

        if (coupon.getMaxUsesPerCustomer() != null && coupon.getMaxUsesPerCustomer() > 0) {
            Optional<CouponUsage> usage = couponUsageRepository.findByCouponIdAndCustomerId(coupon.getId(), customerId);
            if (usage.isPresent()) {
                CouponUsage couponUsage = usage.get();
                if (couponUsage.getUsageCount() >= coupon.getMaxUsesPerCustomer()) {
                    throw new RuntimeException("Limite de uso deste cupom foi atingido para seu cliente. Máximo: " + coupon.getMaxUsesPerCustomer());
                }
            }
        }

        return coupon;
    }

    @Transactional
    public void recordCouponUsage(Long couponId, Long customerId) {
        Coupon coupon = couponRepository.findById(couponId)
            .orElseThrow(() -> new RuntimeException("Cupom não encontrado"));

        Customer customer = customerRepository.findById(customerId)
            .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));

        Optional<CouponUsage> usage = couponUsageRepository.findByCouponIdAndCustomerId(couponId, customerId);
        if (usage.isPresent()) {
            CouponUsage couponUsage = usage.get();
            couponUsage.setUsageCount(couponUsage.getUsageCount() + 1);
            couponUsageRepository.save(couponUsage);
        } else {
            CouponUsage newUsage = new CouponUsage();
            newUsage.setCoupon(coupon);
            newUsage.setCustomer(customer);
            newUsage.setUsageCount(1);
            couponUsageRepository.save(newUsage);
        }
    }

    @Transactional
    public Coupon createExchangeCouponForCustomer(Long customerId, BigDecimal amount) {
        Customer customer = customerRepository.findById(customerId)
            .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));

        Coupon coupon = new Coupon();
        coupon.setCode("EXCHANGE-" + customerId + "-" + System.currentTimeMillis());
        coupon.setDiscount(amount != null ? amount : BigDecimal.ZERO);
        coupon.setDiscountType("FIXED");
        coupon.setCouponType("EXCHANGE");
        coupon.setValidFrom(LocalDateTime.now());
        coupon.setValidTo(LocalDateTime.now().plusDays(30));
        coupon.setMaxUsesPerCustomer(1);
        coupon.setMinOrderValue(BigDecimal.ZERO);

        coupon = couponRepository.save(coupon);

        CouponUsage usage = new CouponUsage();
        usage.setCoupon(coupon);
        usage.setCustomer(customer);
        usage.setUsageCount(0);
        couponUsageRepository.save(usage);

        return coupon;
    }

    public List<Coupon> listCoupons() {
        return couponRepository.findAll();
    }

    public List<Coupon> listCustomerCoupons(Long customerId) {
        customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));

        return couponUsageRepository.findByCustomerIdAndCouponCouponType(customerId, "EXCHANGE")
                .stream()
                .map(CouponUsage::getCoupon)
                .filter(coupon -> coupon.getValidFrom() == null || !LocalDateTime.now().isBefore(coupon.getValidFrom()))
                .filter(coupon -> coupon.getValidTo() == null || !LocalDateTime.now().isAfter(coupon.getValidTo()))
                .filter(coupon -> {
                    if (coupon.getMaxUsesPerCustomer() == null || coupon.getMaxUsesPerCustomer() <= 0) {
                        return true;
                    }
                    Optional<CouponUsage> usage = couponUsageRepository.findByCouponIdAndCustomerId(coupon.getId(), customerId);
                    return usage.map(couponUsage -> couponUsage.getUsageCount() < coupon.getMaxUsesPerCustomer()).orElse(true);
                })
                .collect(Collectors.toList());
    }

    public List<Coupon> listAvailableCouponsForCustomer(Long customerId) {
        customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));

        // Retorna cupons de troca do cliente + cupons promocionais válidos
        LocalDateTime now = LocalDateTime.now();

        List<Coupon> customerExchangeCoupons = couponUsageRepository.findByCustomerIdAndCouponCouponType(customerId, "EXCHANGE")
                .stream()
                .map(CouponUsage::getCoupon)
                .filter(coupon -> coupon.getValidFrom() == null || !now.isBefore(coupon.getValidFrom()))
                .filter(coupon -> coupon.getValidTo() == null || !now.isAfter(coupon.getValidTo()))
                .filter(coupon -> {
                    if (coupon.getMaxUsesPerCustomer() == null || coupon.getMaxUsesPerCustomer() <= 0) {
                        return true;
                    }
                    Optional<CouponUsage> usage = couponUsageRepository.findByCouponIdAndCustomerId(coupon.getId(), customerId);
                    return usage.map(couponUsage -> couponUsage.getUsageCount() < coupon.getMaxUsesPerCustomer()).orElse(true);
                })
                .collect(Collectors.toList());

        // Adiciona cupons promocionais válidos
        List<Coupon> allCoupons = couponRepository.findAll();
        allCoupons.stream()
                .filter(coupon -> coupon.getCouponType() == null || !"EXCHANGE".equalsIgnoreCase(coupon.getCouponType()))
                .filter(coupon -> coupon.getValidFrom() == null || !now.isBefore(coupon.getValidFrom()))
                .filter(coupon -> coupon.getValidTo() == null || !now.isAfter(coupon.getValidTo()))
                .filter(coupon -> {
                    if (coupon.getMaxUsesPerCustomer() == null || coupon.getMaxUsesPerCustomer() <= 0) {
                        return true;
                    }
                    Optional<CouponUsage> usage = couponUsageRepository.findByCouponIdAndCustomerId(coupon.getId(), customerId);
                    return usage.map(couponUsage -> couponUsage.getUsageCount() < coupon.getMaxUsesPerCustomer()).orElse(true);
                })
                .forEach(customerExchangeCoupons::add);

        return customerExchangeCoupons;
    }
}
