package com.velora.service;

import com.velora.dto.OrderDtos;
import com.velora.entity.Order;
import com.velora.entity.Payment;
import com.velora.entity.User;
import com.velora.exception.ApiException;
import com.velora.repository.OrderRepository;
import com.velora.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;

    @Value("${velora.razorpay.key-id:}")
    private String razorpayKeyId;

    @Value("${velora.razorpay.key-secret:}")
    private String razorpayKeySecret;

    @Transactional
    public OrderDtos.RazorpayOrderResponse createPaymentOrder(User user, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }

        boolean testMode = razorpayKeyId == null || razorpayKeyId.isBlank() || razorpayKeySecret == null || razorpayKeySecret.isBlank();
        String rzpOrderId = "order_velora_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);

        Payment payment = paymentRepository.findByOrderId(order.getId())
                .orElse(Payment.builder()
                        .order(order)
                        .provider("RAZORPAY")
                        .amount(order.getTotalAmount())
                        .currency("INR")
                        .build());

        payment.setRazorpayOrderId(rzpOrderId);
        payment.setStatus("CREATED");
        paymentRepository.save(payment);

        return OrderDtos.RazorpayOrderResponse.builder()
                .orderId(order.getId())
                .orderNumber(order.getOrderNumber())
                .razorpayOrderId(rzpOrderId)
                .amount(order.getTotalAmount())
                .currency("INR")
                .keyId(testMode ? "rzp_test_configured_via_env" : razorpayKeyId)
                .testMode(testMode)
                .build();
    }

    @Transactional
    public OrderDtos.OrderDto verifyPayment(User user, OrderDtos.PaymentVerifyRequest request) {
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }

        Payment payment = paymentRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Payment record not found"));

        if (razorpayKeySecret == null || razorpayKeySecret.isBlank()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Razorpay credentials are not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.");
        }

        String payload = request.getRazorpayOrderId() + "|" + request.getRazorpayPaymentId();
        String expectedSignature = hmacSha256(payload, razorpayKeySecret);
        if (!expectedSignature.equals(request.getRazorpaySignature())) {
            payment.setStatus("FAILED");
            paymentRepository.save(payment);
            order.setPaymentStatus("FAILED");
            orderRepository.save(order);
            throw new ApiException(HttpStatus.BAD_REQUEST, "Payment signature verification failed");
        }

        payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
        payment.setRazorpaySignature(request.getRazorpaySignature());
        payment.setStatus("PAID");
        paymentRepository.save(payment);

        order.setPaymentStatus("PAID");
        order.setStatus("CONFIRMED");
        orderRepository.save(order);

        return OrderDtos.OrderDto.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .status(order.getStatus())
                .paymentStatus(order.getPaymentStatus())
                .totalAmount(order.getTotalAmount())
                .build();
    }

    private String hmacSha256(String data, String secret) {
        try {
            Mac sha256 = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            sha256.init(secretKey);
            byte[] hash = sha256.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Signature computation error");
        }
    }
}
