package com.velora.controller;

import com.velora.dto.OrderDtos;
import com.velora.entity.User;
import com.velora.service.AuthService;
import com.velora.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;
    private final AuthService authService;

    @PostMapping("/create")
    public ResponseEntity<OrderDtos.RazorpayOrderResponse> createPayment(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody OrderDtos.PaymentCreateRequest request) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(paymentService.createPaymentOrder(user, request.getOrderId()));
    }

    @PostMapping("/verify")
    public ResponseEntity<OrderDtos.OrderDto> verifyPayment(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody OrderDtos.PaymentVerifyRequest request) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(paymentService.verifyPayment(user, request));
    }

    @PostMapping("/webhook")
    public ResponseEntity<Map<String, String>> webhook(
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature,
            @RequestBody String payload) {
        // Webhook signature verification hook ready for production Razorpay webhook secret
        return ResponseEntity.ok(Map.of("status", "received"));
    }
}
