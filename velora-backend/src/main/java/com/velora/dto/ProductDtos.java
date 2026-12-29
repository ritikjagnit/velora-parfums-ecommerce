package com.velora.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class ProductDtos {

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class CategoryDto {
        private Long id;
        private String name;
        private String slug;
        private String description;
        private String imageUrl;
        private Integer displayOrder;
        private Boolean isActive;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class ProductImageDto {
        private Long id;
        private String imageUrl;
        private String altText;
        private Boolean isPrimary;
        private Integer displayOrder;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class ProductDto {
        private Long id;
        private Long categoryId;
        private String categoryName;
        private String categorySlug;
        private String name;
        private String slug;
        private String shortTagline;
        private String description;
        private BigDecimal price;
        private BigDecimal discountedPrice;
        private Integer stockQuantity;
        private String packSize;
        private String variantsJson;
        private String specificationsJson;
        private Boolean isActive;
        private Boolean isFeatured;
        private List<ProductImageDto> images;
        private Double averageRating;
        private Integer reviewCount;
    }

    @Data
    public static class ProductRequest {
        @NotNull(message = "Category ID is required")
        private Long categoryId;

        @NotBlank(message = "Product name is required")
        private String name;

        @NotBlank(message = "Slug is required")
        private String slug;

        private String shortTagline;

        @NotBlank(message = "Description is required")
        private String description;

        @NotNull @DecimalMin("1.00")
        private BigDecimal price;

        private BigDecimal discountedPrice;

        @NotNull @Min(0)
        private Integer stockQuantity;

        @NotBlank
        private String packSize;

        private String variantsJson;
        private String specificationsJson;
        private Boolean isActive = true;
        private Boolean isFeatured = false;
        private List<String> imageUrls;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class ReviewDto {
        private Long id;
        private Long productId;
        private String productName;
        private String reviewerName;
        private Integer rating;
        private String title;
        private String comment;
        private Boolean isVerifiedPurchase;
        private Boolean isApproved;
        private LocalDateTime createdAt;
    }

    @Data
    public static class ReviewRequest {
        @NotNull @Min(1) @Max(5)
        private Integer rating;

        @Size(max = 180)
        private String title;

        @NotBlank(message = "Review comment is required")
        @Size(min = 5, max = 2000)
        private String comment;
    }
}
