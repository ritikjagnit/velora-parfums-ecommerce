package com.velora.controller;

import com.velora.dto.AdminDtos;
import com.velora.dto.ProductDtos;
import com.velora.entity.Address;
import com.velora.entity.NewsletterSubscriber;
import com.velora.entity.User;
import com.velora.mapper.EntityMapper;
import com.velora.repository.BannerRepository;
import com.velora.repository.NewsletterSubscriberRepository;
import com.velora.service.AddressService;
import com.velora.service.AuthService;
import com.velora.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CustomerController {

    private final WishlistService wishlistService;
    private final AddressService addressService;
    private final AuthService authService;
    private final NewsletterSubscriberRepository newsletterRepository;
    private final BannerRepository bannerRepository;
    private final EntityMapper mapper;

    @GetMapping("/wishlist")
    public ResponseEntity<List<ProductDtos.ProductDto>> getWishlist(@AuthenticationPrincipal UserDetails userDetails) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(wishlistService.getWishlist(user));
    }

    @PostMapping("/wishlist/{productId}")
    public ResponseEntity<Map<String, Boolean>> toggleWishlist(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long productId) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        boolean saved = wishlistService.toggleWishlist(user, productId);
        return ResponseEntity.ok(Map.of("saved", saved));
    }

    @GetMapping("/addresses")
    public ResponseEntity<List<Address>> getAddresses(@AuthenticationPrincipal UserDetails userDetails) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(addressService.getAddresses(user));
    }

    @PostMapping("/addresses")
    public ResponseEntity<Address> addAddress(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Address address) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(addressService.addAddress(user, address));
    }

    @DeleteMapping("/addresses/{id}")
    public ResponseEntity<Void> deleteAddress(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        addressService.deleteAddress(user, id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/newsletter/subscribe")
    public ResponseEntity<Map<String, String>> subscribe(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null || !email.contains("@")) {
            return ResponseEntity.badRequest().body(Map.of("message", "Please provide a valid email address"));
        }
        String normalized = email.trim().toLowerCase();
        if (newsletterRepository.findByEmailIgnoreCase(normalized).isEmpty()) {
            newsletterRepository.save(NewsletterSubscriber.builder().email(normalized).build());
        }
        return ResponseEntity.ok(Map.of("message", "You are subscribed to VELORA Dispatches."));
    }

    @PostMapping("/pincode/check")
    public ResponseEntity<Map<String, Object>> checkPincode(@RequestBody Map<String, String> body) {
        String pincode = body.getOrDefault("pincode", "").trim();
        if (!pincode.matches("^[1-9][0-9]{5}$")) {
            return ResponseEntity.badRequest().body(Map.of("serviceable", false, "message", "Please enter a valid 6-digit Indian PIN code."));
        }
        boolean express = pincode.startsWith("1") || pincode.startsWith("4") || pincode.startsWith("5");
        return ResponseEntity.ok(Map.of(
                "serviceable", true,
                "pincode", pincode,
                "estimatedDays", express ? "1–2 business days" : "2–4 business days",
                "codAvailable", true,
                "discreetPackaging", true
        ));
    }

    @GetMapping("/banners")
    public ResponseEntity<List<AdminDtos.BannerDto>> getActiveBanners() {
        return ResponseEntity.ok(bannerRepository.findByIsActiveTrueOrderByDisplayOrderAsc().stream()
                .map(mapper::toBannerDto)
                .toList());
    }
}
