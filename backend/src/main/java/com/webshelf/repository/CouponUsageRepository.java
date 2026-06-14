package com.webshelf.repository;

import com.webshelf.entity.CouponUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CouponUsageRepository extends JpaRepository<CouponUsage, Long> {

    Optional<CouponUsage> findByCouponIdAndCustomerId(Long couponId, Long customerId);

    List<CouponUsage> findByCustomerIdAndCouponCouponType(Long customerId, String couponType);
}
