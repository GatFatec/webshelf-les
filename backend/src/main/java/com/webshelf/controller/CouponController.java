package com.webshelf.controller;

import com.webshelf.entity.Coupon;
import com.webshelf.service.CouponService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/coupons")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5500", "http://localhost:5500"})
@RequiredArgsConstructor
public class CouponController {

    private final CouponService couponService;

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<?> listCouponsByCustomer(@PathVariable Long customerId) {
        try {
            return ResponseEntity.ok(couponService.listAvailableCouponsForCustomer(customerId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @GetMapping
    public ResponseEntity<List<Coupon>> listCoupons() {
        return ResponseEntity.ok(couponService.listCoupons());
    }

    @GetMapping("/validate")
    public ResponseEntity<?> validateCoupon(@RequestParam String code, @RequestParam Long customerId) {
        try {
            Coupon coupon = couponService.validateCoupon(code, customerId);
            return ResponseEntity.ok(coupon);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                Map.of("erro", e.getMessage())
            );
        }
    }
}