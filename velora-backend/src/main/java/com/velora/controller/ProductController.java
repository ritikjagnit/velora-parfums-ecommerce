package com.velora.controller;

import com.velora.dto.ProductDtos;
import com.velora.entity.User;
import com.velora.service.AuthService;
import com.velora.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final AuthService authService;

    @GetMapping("/products")
    public ResponseEntity<Page<ProductDtos.ProductDto>> getProducts(
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "featured") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(productService.getProducts(category, sort, page, size));
    }

    @GetMapping("/products/featured")
    public ResponseEntity<List<ProductDtos.ProductDto>> getFeatured() {
        return ResponseEntity.ok(productService.getFeaturedProducts());
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<ProductDtos.ProductDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getById(id));
    }

    @GetMapping("/products/slug/{slug}")
    public ResponseEntity<ProductDtos.ProductDto> getBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(productService.getBySlug(slug));
    }

    @GetMapping("/products/search")
    public ResponseEntity<Page<ProductDtos.ProductDto>> search(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(productService.search(q, page, size));
    }

    @GetMapping("/products/{id}/reviews")
    public ResponseEntity<List<ProductDtos.ReviewDto>> getReviews(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductReviews(id));
    }

    @PostMapping("/products/{id}/reviews")
    public ResponseEntity<ProductDtos.ReviewDto> addReview(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ProductDtos.ReviewRequest request) {
        User user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.addReview(id, user, request));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<ProductDtos.CategoryDto>> getCategories() {
        return ResponseEntity.ok(productService.getActiveCategories());
    }
}
