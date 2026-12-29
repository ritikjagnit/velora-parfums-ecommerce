package com.velora.service;

import com.velora.dto.AdminDtos;
import com.velora.dto.OrderDtos;
import com.velora.dto.ProductDtos;
import com.velora.entity.*;
import com.velora.exception.ApiException;
import com.velora.mapper.EntityMapper;
import com.velora.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final CouponRepository couponRepository;
    private final ReviewRepository reviewRepository;
    private final NewsletterSubscriberRepository newsletterRepository;
    private final BannerRepository bannerRepository;
    private final EntityMapper mapper;

    @Transactional(readOnly = true)
    public AdminDtos.DashboardStatsDto getDashboardStats() {
        long totalOrders = orderRepository.count();
        BigDecimal totalRevenue = orderRepository.sumTotalRevenue();
        long totalCustomers = userRepository.count();
        long totalProducts = productRepository.count();
        long pendingOrders = orderRepository.countByStatus("PENDING");

        List<ProductDtos.ProductDto> lowStock = productRepository.findByStockQuantityLessThanEqualAndIsActiveTrue(15)
                .stream()
                .map(p -> mapper.toProductDto(p, List.of()))
                .toList();

        List<OrderDtos.OrderDto> recentOrders = orderRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 8))
                .getContent().stream().map(mapper::toOrderDto).toList();

        return AdminDtos.DashboardStatsDto.builder()
                .totalOrders(totalOrders)
                .totalRevenue(totalRevenue)
                .totalCustomers(totalCustomers)
                .totalProducts(totalProducts)
                .pendingOrders(pendingOrders)
                .lowStockProducts(lowStock)
                .recentOrders(recentOrders)
                .build();
    }

    @Transactional(readOnly = true)
    public Page<OrderDtos.OrderDto> getAllOrders(int page, int size) {
        return orderRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size))
                .map(mapper::toOrderDto);
    }

    @Transactional
    public OrderDtos.OrderDto updateOrderStatus(Long orderId, OrderDtos.UpdateOrderStatusRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));

        order.setStatus(request.getStatus().toUpperCase());
        if (request.getTrackingNumber() != null) order.setTrackingNumber(request.getTrackingNumber());
        if (request.getCourierName() != null) order.setCourierName(request.getCourierName());

        if ("REFUNDED".equalsIgnoreCase(request.getStatus())) {
            order.setPaymentStatus("REFUNDED");
        }
        return mapper.toOrderDto(orderRepository.save(order));
    }

    @Transactional
    public ProductDtos.ProductDto createProduct(ProductDtos.ProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found"));

        Product product = Product.builder()
                .category(category)
                .name(request.getName().trim())
                .slug(request.getSlug().trim().toLowerCase())
                .shortTagline(request.getShortTagline())
                .description(request.getDescription())
                .price(request.getPrice())
                .discountedPrice(request.getDiscountedPrice())
                .stockQuantity(request.getStockQuantity())
                .packSize(request.getPackSize())
                .variantsJson(request.getVariantsJson())
                .specificationsJson(request.getSpecificationsJson())
                .isActive(Boolean.TRUE.equals(request.getIsActive()))
                .isFeatured(Boolean.TRUE.equals(request.getIsFeatured()))
                .build();

        if (request.getImageUrls() != null) {
            for (int i = 0; i < request.getImageUrls().size(); i++) {
                String url = request.getImageUrls().get(i);
                if (url != null && !url.isBlank()) {
                    product.getImages().add(ProductImage.builder()
                            .product(product)
                            .imageUrl(url.trim())
                            .altText(product.getName())
                            .isPrimary(i == 0)
                            .displayOrder(i + 1)
                            .build());
                }
            }
        }
        product = productRepository.save(product);
        return mapper.toProductDto(product, List.of());
    }

    @Transactional
    public ProductDtos.ProductDto updateProduct(Long id, ProductDtos.ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found"));

        product.setCategory(category);
        product.setName(request.getName().trim());
        product.setSlug(request.getSlug().trim().toLowerCase());
        product.setShortTagline(request.getShortTagline());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setDiscountedPrice(request.getDiscountedPrice());
        product.setStockQuantity(request.getStockQuantity());
        product.setPackSize(request.getPackSize());
        product.setVariantsJson(request.getVariantsJson());
        product.setSpecificationsJson(request.getSpecificationsJson());
        product.setIsActive(Boolean.TRUE.equals(request.getIsActive()));
        product.setIsFeatured(Boolean.TRUE.equals(request.getIsFeatured()));

        if (request.getImageUrls() != null) {
            product.getImages().clear();
            for (int i = 0; i < request.getImageUrls().size(); i++) {
                String url = request.getImageUrls().get(i);
                if (url != null && !url.isBlank()) {
                    product.getImages().add(ProductImage.builder()
                            .product(product)
                            .imageUrl(url.trim())
                            .altText(product.getName())
                            .isPrimary(i == 0)
                            .displayOrder(i + 1)
                            .build());
                }
            }
        }
        product = productRepository.save(product);
        return mapper.toProductDto(product, List.of());
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        product.setIsActive(false);
        productRepository.save(product);
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.CustomerAdminDto> getCustomers() {
        return userRepository.findAll().stream()
                .map(u -> AdminDtos.CustomerAdminDto.builder()
                        .id(u.getId())
                        .fullName(u.getFullName())
                        .email(u.getEmail())
                        .phone(u.getPhone())
                        .isActive(u.getIsActive())
                        .orderCount(orderRepository.findByUserIdOrderByCreatedAtDesc(u.getId()).size())
                        .createdAt(u.getCreatedAt())
                        .build())
                .toList();
    }

    @Transactional
    public AdminDtos.CustomerAdminDto toggleCustomerStatus(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Customer not found"));
        user.setIsActive(!Boolean.TRUE.equals(user.getIsActive()));
        user = userRepository.save(user);
        return AdminDtos.CustomerAdminDto.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .isActive(user.getIsActive())
                .orderCount(orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).size())
                .createdAt(user.getCreatedAt())
                .build();
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.CouponDto> getCoupons() {
        return couponRepository.findAll().stream().map(mapper::toCouponDto).toList();
    }

    @Transactional
    public AdminDtos.CouponDto createCoupon(AdminDtos.CouponDto dto) {
        Coupon coupon = Coupon.builder()
                .code(dto.getCode().trim().toUpperCase())
                .discountType(dto.getDiscountType().toUpperCase())
                .discountValue(dto.getDiscountValue())
                .minOrderAmount(dto.getMinOrderAmount() != null ? dto.getMinOrderAmount() : BigDecimal.ZERO)
                .maxDiscountAmount(dto.getMaxDiscountAmount())
                .usageLimit(dto.getUsageLimit())
                .expiresAt(dto.getExpiresAt())
                .isActive(dto.getIsActive() != null ? dto.getIsActive() : true)
                .build();
        return mapper.toCouponDto(couponRepository.save(coupon));
    }

    @Transactional(readOnly = true)
    public List<ProductDtos.ReviewDto> getAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc().stream().map(mapper::toReviewDto).toList();
    }

    @Transactional
    public ProductDtos.ReviewDto toggleReviewApproval(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Review not found"));
        review.setIsApproved(!Boolean.TRUE.equals(review.getIsApproved()));
        return mapper.toReviewDto(reviewRepository.save(review));
    }

    @Transactional(readOnly = true)
    public List<NewsletterSubscriber> getSubscribers() {
        return newsletterRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.BannerDto> getBanners() {
        return bannerRepository.findAll().stream().map(mapper::toBannerDto).toList();
    }

    @Transactional
    public AdminDtos.BannerDto saveBanner(AdminDtos.BannerDto dto) {
        Banner banner = dto.getId() != null
                ? bannerRepository.findById(dto.getId()).orElse(new Banner())
                : new Banner();
        banner.setTitle(dto.getTitle());
        banner.setSubtitle(dto.getSubtitle());
        banner.setImageUrl(dto.getImageUrl());
        banner.setCtaText(dto.getCtaText());
        banner.setCtaLink(dto.getCtaLink());
        banner.setPlacement(dto.getPlacement() != null ? dto.getPlacement() : "HERO");
        banner.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);
        banner.setDisplayOrder(dto.getDisplayOrder() != null ? dto.getDisplayOrder() : 0);
        return mapper.toBannerDto(bannerRepository.save(banner));
    }
}
