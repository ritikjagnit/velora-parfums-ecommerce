package com.velora.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class AdminDtos {

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class DashboardStatsDto {
        private long totalOrders;
        private BigDecimal totalRevenue;
        private long totalCustomers;
        private long totalProducts;
        private long pendingOrders;
        private List<ProductDtos.ProductDto> lowStockProducts;
        private List<OrderDtos.OrderDto> recentOrders;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class CouponDto {
        private Long id;
        private String code;
        private String discountType;
        private BigDecimal discountValue;
        private BigDecimal minOrderAmount;
        private BigDecimal maxDiscountAmount;
        private Integer usageLimit;
        private Integer usedCount;
        private LocalDateTime expiresAt;
        private Boolean isActive;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class CustomerAdminDto {
        private Long id;
        private String fullName;
        private String email;
        private String phone;
        private Boolean isActive;
        private long orderCount;
        private LocalDateTime createdAt;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class BannerDto {
        private Long id;
        private String title;
        private String subtitle;
        private String imageUrl;
        private String ctaText;
        private String ctaLink;
        private String placement;
        private Boolean isActive;
        private Integer displayOrder;
    }
}
