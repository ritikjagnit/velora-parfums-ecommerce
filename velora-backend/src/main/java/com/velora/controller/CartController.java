package com.velora.controller;

import com.velora.dto.CartDtos;
import com.velora.entity.User;
import com.velora.service.AuthService;
import com.velora.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<CartDtos.CartDto> getCart(@AuthenticationPrincipal UserDetails userDetails) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(cartService.getCart(user));
    }

    @PostMapping("/items")
    public ResponseEntity<CartDtos.CartDto> addItem(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CartDtos.AddToCartRequest request) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(cartService.addItem(user, request));
    }

    @PutMapping("/items/{id}")
    public ResponseEntity<CartDtos.CartDto> updateItem(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody CartDtos.UpdateCartItemRequest request) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(cartService.updateItem(user, id, request));
    }

    @DeleteMapping("/items/{id}")
    public ResponseEntity<CartDtos.CartDto> removeItem(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(cartService.removeItem(user, id));
    }

    @PostMapping("/coupon")
    public ResponseEntity<CartDtos.CartDto> applyCoupon(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CartDtos.ApplyCouponRequest request) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(cartService.applyCoupon(user, request.getCode()));
    }

    @DeleteMapping("/coupon")
    public ResponseEntity<CartDtos.CartDto> removeCoupon(@AuthenticationPrincipal UserDetails userDetails) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(cartService.removeCoupon(user));
    }
}
