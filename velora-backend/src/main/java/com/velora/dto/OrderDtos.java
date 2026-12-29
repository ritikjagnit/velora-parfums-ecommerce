package com.velora.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class OrderDtos {

    @Data
    public static class CreateOrderRequest {
        @NotBlank(message = "Recipient name is required")
        private String recipientName;

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[0-9]{10,15}$", message = "Enter a valid phone number")
        private String phone;

        @NotBlank(message = "Address line 1 is required")
        private String shippingLine1;

        private String shippingLine2;

        @NotBlank(message = "City is required")
        private String city;

        @NotBlank(message = "State is required")
        private String state;

        @NotBlank(message = "PIN code is required")
        @Pattern(regexp = "^[0-9]{6}$", message = "Enter a valid 6-digit PIN code")
        private String pincode;

        private String deliveryInstructions;
        private Boolean discreetPackaging = true;

        @NotBlank(message = "Payment method is required")
        private String paymentMethod; // RAZORPAY or COD

        private String couponCode;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class OrderItemDto {
        private Long id;
        private Long productId;
        private String productName;
        private String productImage;
        private String packSize;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal totalPrice;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class OrderDto {
        private Long id;
        private String orderNumber;
        private String status;
        private BigDecimal subtotal;
        private BigDecimal discountAmount;
        private BigDecimal shippingAmount;
        private BigDecimal totalAmount;
        private String couponCode;
        private String paymentMethod;
        private String paymentStatus;
        private Boolean discreetPackaging;
        private String recipientName;
        private String phone;
        private String shippingLine1;
        private String shippingLine2;
        private String city;
        private String state;
        private String pincode;
        private String deliveryInstructions;
        private String trackingNumber;
        private String courierName;
        private List<OrderItemDto> items;
        private LocalDateTime createdAt;
    }

    @Data
    public static class UpdateOrderStatusRequest {
        @NotBlank(message = "Status is required")
        private String status;
        private String trackingNumber;
        private String courierName;
    }

    @Data
    public static class PaymentCreateRequest {
        private Long orderId;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class RazorpayOrderResponse {
        private Long orderId;
        private String orderNumber;
        private String razorpayOrderId;
        private BigDecimal amount;
        private String currency;
        private String keyId;
        private boolean testMode;
    }

    @Data
    public static class PaymentVerifyRequest {
        private Long orderId;
        @NotBlank
        private String razorpayOrderId;
        @NotBlank
        private String razorpayPaymentId;
        @NotBlank
        private String razorpaySignature;
    }
}
