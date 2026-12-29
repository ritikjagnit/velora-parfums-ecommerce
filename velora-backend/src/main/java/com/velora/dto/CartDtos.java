package com.velora.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;

public class CartDtos {

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class CartItemDto {
        private Long id;
        private Long productId;
        private String productName;
        private String productSlug;
        private String productImage;
        private String packSize;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal lineTotal;
        private Integer availableStock;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class CartDto {
        private Long id;
        private List<CartItemDto> items;
        private String couponCode;
        private BigDecimal subtotal;
        private BigDecimal discountAmount;
        private BigDecimal shippingAmount;
        private BigDecimal totalAmount;
        private Integer totalItems;
    }

    @Data
    public static class AddToCartRequest {
        @NotNull(message = "Product ID is required")
        private Long productId;

        @NotBlank(message = "Pack size is required")
        private String packSize;

        @NotNull @Min(1)
        private Integer quantity;
    }

    @Data
    public static class UpdateCartItemRequest {
        @NotNull @Min(1)
        private Integer quantity;
    }

    @Data
    public static class ApplyCouponRequest {
        @NotBlank(message = "Coupon code is required")
        private String code;
    }
}
