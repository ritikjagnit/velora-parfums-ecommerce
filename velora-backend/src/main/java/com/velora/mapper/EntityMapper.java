package com.velora.mapper;

import com.velora.dto.AdminDtos;
import com.velora.dto.AuthDtos;
import com.velora.dto.OrderDtos;
import com.velora.dto.ProductDtos;
import com.velora.entity.*;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class EntityMapper {

    public AuthDtos.UserSummaryDto toUserSummary(User user) {
        return AuthDtos.UserSummaryDto.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .roles(user.getRoles().stream().map(Role::getName).toList())
                .isActive(user.getIsActive())
                .build();
    }

    public ProductDtos.CategoryDto toCategoryDto(Category c) {
        return ProductDtos.CategoryDto.builder()
                .id(c.getId())
                .name(c.getName())
                .slug(c.getSlug())
                .description(c.getDescription())
                .imageUrl(c.getImageUrl())
                .displayOrder(c.getDisplayOrder())
                .isActive(c.getIsActive())
                .build();
    }

    public ProductDtos.ProductDto toProductDto(Product p, List<Review> approvedReviews) {
        double avg = 0.0;
        int count = 0;
        if (approvedReviews != null && !approvedReviews.isEmpty()) {
            count = approvedReviews.size();
            avg = approvedReviews.stream().mapToInt(Review::getRating).average().orElse(0.0);
            avg = Math.round(avg * 10.0) / 10.0;
        }
        return ProductDtos.ProductDto.builder()
                .id(p.getId())
                .categoryId(p.getCategory().getId())
                .categoryName(p.getCategory().getName())
                .categorySlug(p.getCategory().getSlug())
                .name(p.getName())
                .slug(p.getSlug())
                .shortTagline(p.getShortTagline())
                .description(p.getDescription())
                .price(p.getPrice())
                .discountedPrice(p.getDiscountedPrice())
                .stockQuantity(p.getStockQuantity())
                .packSize(p.getPackSize())
                .variantsJson(p.getVariantsJson())
                .specificationsJson(p.getSpecificationsJson())
                .isActive(p.getIsActive())
                .isFeatured(p.getIsFeatured())
                .images(p.getImages().stream().map(img -> ProductDtos.ProductImageDto.builder()
                        .id(img.getId())
                        .imageUrl(img.getImageUrl())
                        .altText(img.getAltText())
                        .isPrimary(img.getIsPrimary())
                        .displayOrder(img.getDisplayOrder())
                        .build()).toList())
                .averageRating(avg)
                .reviewCount(count)
                .build();
    }

    public ProductDtos.ReviewDto toReviewDto(Review r) {
        return ProductDtos.ReviewDto.builder()
                .id(r.getId())
                .productId(r.getProduct().getId())
                .productName(r.getProduct().getName())
                .reviewerName(r.getReviewerName())
                .rating(r.getRating())
                .title(r.getTitle())
                .comment(r.getComment())
                .isVerifiedPurchase(r.getIsVerifiedPurchase())
                .isApproved(r.getIsApproved())
                .createdAt(r.getCreatedAt())
                .build();
    }

    public OrderDtos.OrderDto toOrderDto(Order o) {
        return OrderDtos.OrderDto.builder()
                .id(o.getId())
                .orderNumber(o.getOrderNumber())
                .status(o.getStatus())
                .subtotal(o.getSubtotal())
                .discountAmount(o.getDiscountAmount())
                .shippingAmount(o.getShippingAmount())
                .totalAmount(o.getTotalAmount())
                .couponCode(o.getCouponCode())
                .paymentMethod(o.getPaymentMethod())
                .paymentStatus(o.getPaymentStatus())
                .discreetPackaging(o.getDiscreetPackaging())
                .recipientName(o.getRecipientName())
                .phone(o.getPhone())
                .shippingLine1(o.getShippingLine1())
                .shippingLine2(o.getShippingLine2())
                .city(o.getCity())
                .state(o.getState())
                .pincode(o.getPincode())
                .deliveryInstructions(o.getDeliveryInstructions())
                .trackingNumber(o.getTrackingNumber())
                .courierName(o.getCourierName())
                .items(o.getItems().stream().map(item -> OrderDtos.OrderItemDto.builder()
                        .id(item.getId())
                        .productId(item.getProduct().getId())
                        .productName(item.getProductName())
                        .productImage(item.getProductImage())
                        .packSize(item.getPackSize())
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .totalPrice(item.getTotalPrice())
                        .build()).toList())
                .createdAt(o.getCreatedAt())
                .build();
    }

    public AdminDtos.CouponDto toCouponDto(Coupon c) {
        return AdminDtos.CouponDto.builder()
                .id(c.getId())
                .code(c.getCode())
                .discountType(c.getDiscountType())
                .discountValue(c.getDiscountValue())
                .minOrderAmount(c.getMinOrderAmount())
                .maxDiscountAmount(c.getMaxDiscountAmount())
                .usageLimit(c.getUsageLimit())
                .usedCount(c.getUsedCount())
                .expiresAt(c.getExpiresAt())
                .isActive(c.getIsActive())
                .build();
    }

    public AdminDtos.BannerDto toBannerDto(Banner b) {
        return AdminDtos.BannerDto.builder()
                .id(b.getId())
                .title(b.getTitle())
                .subtitle(b.getSubtitle())
                .imageUrl(b.getImageUrl())
                .ctaText(b.getCtaText())
                .ctaLink(b.getCtaLink())
                .placement(b.getPlacement())
                .isActive(b.getIsActive())
                .displayOrder(b.getDisplayOrder())
                .build();
    }
}
