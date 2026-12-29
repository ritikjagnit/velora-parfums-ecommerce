package com.velora.controller;

import com.velora.dto.AdminDtos;
import com.velora.dto.OrderDtos;
import com.velora.dto.ProductDtos;
import com.velora.entity.NewsletterSubscriber;
import com.velora.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDtos.DashboardStatsDto> dashboard() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/orders")
    public ResponseEntity<Page<OrderDtos.OrderDto>> getOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(adminService.getAllOrders(page, size));
    }

    @PutMapping("/orders/{id}/status")
    public ResponseEntity<OrderDtos.OrderDto> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderDtos.UpdateOrderStatusRequest request) {
        return ResponseEntity.ok(adminService.updateOrderStatus(id, request));
    }

    @PostMapping("/products")
    public ResponseEntity<ProductDtos.ProductDto> createProduct(@Valid @RequestBody ProductDtos.ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createProduct(request));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<ProductDtos.ProductDto> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductDtos.ProductRequest request) {
        return ResponseEntity.ok(adminService.updateProduct(id, request));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        adminService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/customers")
    public ResponseEntity<List<AdminDtos.CustomerAdminDto>> getCustomers() {
        return ResponseEntity.ok(adminService.getCustomers());
    }

    @PutMapping("/customers/{id}/toggle-status")
    public ResponseEntity<AdminDtos.CustomerAdminDto> toggleCustomer(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.toggleCustomerStatus(id));
    }

    @GetMapping("/coupons")
    public ResponseEntity<List<AdminDtos.CouponDto>> getCoupons() {
        return ResponseEntity.ok(adminService.getCoupons());
    }

    @PostMapping("/coupons")
    public ResponseEntity<AdminDtos.CouponDto> createCoupon(@RequestBody AdminDtos.CouponDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createCoupon(dto));
    }

    @GetMapping("/reviews")
    public ResponseEntity<List<ProductDtos.ReviewDto>> getReviews() {
        return ResponseEntity.ok(adminService.getAllReviews());
    }

    @PutMapping("/reviews/{id}/toggle")
    public ResponseEntity<ProductDtos.ReviewDto> toggleReview(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.toggleReviewApproval(id));
    }

    @GetMapping("/subscribers")
    public ResponseEntity<List<NewsletterSubscriber>> getSubscribers() {
        return ResponseEntity.ok(adminService.getSubscribers());
    }

    @GetMapping("/banners")
    public ResponseEntity<List<AdminDtos.BannerDto>> getBanners() {
        return ResponseEntity.ok(adminService.getBanners());
    }

    @PostMapping("/banners")
    public ResponseEntity<AdminDtos.BannerDto> saveBanner(@RequestBody AdminDtos.BannerDto dto) {
        return ResponseEntity.ok(adminService.saveBanner(dto));
    }
}
