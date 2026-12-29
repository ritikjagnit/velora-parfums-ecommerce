package com.velora.service;

import com.velora.dto.OrderDtos;
import com.velora.entity.*;
import com.velora.exception.ApiException;
import com.velora.mapper.EntityMapper;
import com.velora.repository.CartRepository;
import com.velora.repository.CouponRepository;
import com.velora.repository.OrderRepository;
import com.velora.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;
    private final CartService cartService;
    private final EntityMapper mapper;

    @Transactional
    public OrderDtos.OrderDto createOrder(User user, OrderDtos.CreateOrderRequest request, String idempotencyKey) {
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            var existing = orderRepository.findByIdempotencyKey(idempotencyKey);
            if (existing.isPresent()) {
                return mapper.toOrderDto(existing.get());
            }
        }

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Your cart is empty"));

        if (cart.getItems().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Your cart is empty");
        }

        String method = request.getPaymentMethod().toUpperCase();
        if (!"COD".equals(method) && !"RAZORPAY".equals(method)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported payment method");
        }

        List<OrderItem> orderItems = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        // Lock each product row for update to prevent overselling
        for (CartItem cartItem : cart.getItems()) {
            Product product = productRepository.findByIdForUpdate(cartItem.getProduct().getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));

            if (!Boolean.TRUE.equals(product.getIsActive())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, product.getName() + " is no longer available");
            }
            if (product.getStockQuantity() < cartItem.getQuantity()) {
                throw new ApiException(HttpStatus.CONFLICT, "Insufficient stock for " + product.getName());
            }

            product.setStockQuantity(product.getStockQuantity() - cartItem.getQuantity());
            productRepository.save(product);

            BigDecimal unitPrice = product.getEffectivePrice();
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            subtotal = subtotal.add(lineTotal);

            String image = product.getImages().stream().findFirst().map(ProductImage::getImageUrl).orElse("");
            orderItems.add(OrderItem.builder()
                    .product(product)
                    .productName(product.getName())
                    .productImage(image)
                    .packSize(cartItem.getPackSize())
                    .quantity(cartItem.getQuantity())
                    .unitPrice(unitPrice)
                    .totalPrice(lineTotal)
                    .build());
        }

        BigDecimal discount = BigDecimal.ZERO;
        String couponCode = request.getCouponCode() != null && !request.getCouponCode().isBlank()
                ? request.getCouponCode().trim()
                : cart.getCouponCode();

        if (couponCode != null && !couponCode.isBlank()) {
            Coupon coupon = cartService.validateCoupon(couponCode, subtotal);
            discount = cartService.calculateDiscount(coupon, subtotal);
            coupon.setUsedCount(coupon.getUsedCount() + 1);
            couponRepository.save(coupon);
            couponCode = coupon.getCode();
        }

        BigDecimal afterDiscount = subtotal.subtract(discount).max(BigDecimal.ZERO);
        BigDecimal shipping = cartService.calculateShipping(afterDiscount);
        BigDecimal total = afterDiscount.add(shipping);

        String orderNumber = "VLR-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyMMdd"))
                + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        Order order = Order.builder()
                .orderNumber(orderNumber)
                .user(user)
                .status("COD".equals(method) ? "CONFIRMED" : "PENDING")
                .subtotal(subtotal)
                .discountAmount(discount)
                .shippingAmount(shipping)
                .totalAmount(total)
                .couponCode(couponCode)
                .paymentMethod(method)
                .paymentStatus("PENDING")
                .discreetPackaging(Boolean.TRUE.equals(request.getDiscreetPackaging()))
                .recipientName(request.getRecipientName().trim())
                .phone(request.getPhone().trim())
                .shippingLine1(request.getShippingLine1().trim())
                .shippingLine2(request.getShippingLine2())
                .city(request.getCity().trim())
                .state(request.getState().trim())
                .pincode(request.getPincode().trim())
                .deliveryInstructions(request.getDeliveryInstructions())
                .idempotencyKey(idempotencyKey)
                .build();

        for (OrderItem item : orderItems) {
            item.setOrder(order);
            order.getItems().add(item);
        }

        order = orderRepository.save(order);
        cartService.clearCart(user);
        return mapper.toOrderDto(order);
    }

    @Transactional(readOnly = true)
    public List<OrderDtos.OrderDto> getMyOrders(User user) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(mapper::toOrderDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderDtos.OrderDto getOrderById(User user, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));

        boolean isAdmin = user.getRoles().stream().anyMatch(r -> "ROLE_ADMIN".equals(r.getName()));
        if (!order.getUser().getId().equals(user.getId()) && !isAdmin) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }
        return mapper.toOrderDto(order);
    }

    @Transactional(readOnly = true)
    public OrderDtos.OrderDto trackByOrderNumber(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        // Return only non-sensitive tracking fields
        return OrderDtos.OrderDto.builder()
                .orderNumber(order.getOrderNumber())
                .status(order.getStatus())
                .paymentMethod(order.getPaymentMethod())
                .paymentStatus(order.getPaymentStatus())
                .discreetPackaging(order.getDiscreetPackaging())
                .city(order.getCity())
                .state(order.getState())
                .trackingNumber(order.getTrackingNumber())
                .courierName(order.getCourierName())
                .totalAmount(order.getTotalAmount())
                .createdAt(order.getCreatedAt())
                .build();
    }
}
