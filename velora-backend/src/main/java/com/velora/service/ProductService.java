package com.velora.service;

import com.velora.dto.ProductDtos;
import com.velora.entity.Product;
import com.velora.entity.Review;
import com.velora.entity.User;
import com.velora.exception.ApiException;
import com.velora.mapper.EntityMapper;
import com.velora.repository.CategoryRepository;
import com.velora.repository.ProductRepository;
import com.velora.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;
    private final EntityMapper mapper;

    @Transactional(readOnly = true)
    public Page<ProductDtos.ProductDto> getProducts(String categorySlug, String sortBy, int page, int size) {
        Sort sort = resolveSort(sortBy);
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Product> productPage = (categorySlug != null && !categorySlug.isBlank() && !"all".equalsIgnoreCase(categorySlug))
                ? productRepository.findByCategorySlugAndIsActiveTrue(categorySlug, pageable)
                : productRepository.findByIsActiveTrue(pageable);

        return productPage.map(p -> mapper.toProductDto(p, reviewRepository.findByProductIdAndIsApprovedTrueOrderByCreatedAtDesc(p.getId())));
    }

    @Transactional(readOnly = true)
    public List<ProductDtos.ProductDto> getFeaturedProducts() {
        return productRepository.findByIsFeaturedTrueAndIsActiveTrueOrderByCreatedAtDesc().stream()
                .map(p -> mapper.toProductDto(p, reviewRepository.findByProductIdAndIsApprovedTrueOrderByCreatedAtDesc(p.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductDtos.ProductDto getById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        return mapper.toProductDto(product, reviewRepository.findByProductIdAndIsApprovedTrueOrderByCreatedAtDesc(product.getId()));
    }

    @Transactional(readOnly = true)
    public ProductDtos.ProductDto getBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        return mapper.toProductDto(product, reviewRepository.findByProductIdAndIsApprovedTrueOrderByCreatedAtDesc(product.getId()));
    }

    @Transactional(readOnly = true)
    public Page<ProductDtos.ProductDto> search(String query, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return productRepository.searchActiveProducts(query == null ? "" : query.trim(), pageable)
                .map(p -> mapper.toProductDto(p, reviewRepository.findByProductIdAndIsApprovedTrueOrderByCreatedAtDesc(p.getId())));
    }

    @Transactional(readOnly = true)
    public List<ProductDtos.CategoryDto> getActiveCategories() {
        return categoryRepository.findByIsActiveTrueOrderByDisplayOrderAsc().stream()
                .map(mapper::toCategoryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductDtos.ReviewDto> getProductReviews(Long productId) {
        return reviewRepository.findByProductIdAndIsApprovedTrueOrderByCreatedAtDesc(productId).stream()
                .map(mapper::toReviewDto)
                .toList();
    }

    @Transactional
    public ProductDtos.ReviewDto addReview(Long productId, User user, ProductDtos.ReviewRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));

        Review review = Review.builder()
                .product(product)
                .user(user)
                .reviewerName(user.getFullName())
                .rating(request.getRating())
                .title(request.getTitle())
                .comment(request.getComment().trim())
                .isVerifiedPurchase(true)
                .isApproved(true)
                .build();

        return mapper.toReviewDto(reviewRepository.save(review));
    }

    private Sort resolveSort(String sortBy) {
        if ("price_asc".equalsIgnoreCase(sortBy)) return Sort.by(Sort.Direction.ASC, "price");
        if ("price_desc".equalsIgnoreCase(sortBy)) return Sort.by(Sort.Direction.DESC, "price");
        if ("newest".equalsIgnoreCase(sortBy)) return Sort.by(Sort.Direction.DESC, "createdAt");
        return Sort.by(Sort.Direction.DESC, "isFeatured").and(Sort.by(Sort.Direction.DESC, "createdAt"));
    }
}
