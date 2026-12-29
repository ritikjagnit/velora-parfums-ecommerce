package com.velora.controller;

import com.velora.dto.OrderDtos;
import com.velora.entity.User;
import com.velora.service.AuthService;
import com.velora.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final AuthService authService;

    @PostMapping
    public ResponseEntity<OrderDtos.OrderDto> createOrder(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody OrderDtos.CreateOrderRequest request,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.createOrder(user, request, idempotencyKey));
    }

    @GetMapping("/my-orders")
    public ResponseEntity<List<OrderDtos.OrderDto>> getMyOrders(@AuthenticationPrincipal UserDetails userDetails) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(orderService.getMyOrders(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDtos.OrderDto> getOrderById(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(orderService.getOrderById(user, id));
    }

    @GetMapping("/track/{orderNumber}")
    public ResponseEntity<OrderDtos.OrderDto> trackOrder(@PathVariable String orderNumber) {
        return ResponseEntity.ok(orderService.trackByOrderNumber(orderNumber));
    }
}
