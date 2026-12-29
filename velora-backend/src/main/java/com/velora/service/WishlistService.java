package com.velora.service;

import com.velora.dto.ProductDtos;
import com.velora.entity.Product;
import com.velora.entity.User;
import com.velora.entity.Wishlist;
import com.velora.exception.ApiException;
import com.velora.mapper.EntityMapper;
import com.velora.repository.ProductRepository;
import com.velora.repository.ReviewRepository;
import com.velora.repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final ReviewRepository reviewRepository;
    private final EntityMapper mapper;

    @Transactional(readOnly = true)
    public List<ProductDtos.ProductDto> getWishlist(User user) {
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(w -> mapper.toProductDto(w.getProduct(),
                        reviewRepository.findByProductIdAndIsApprovedTrueOrderByCreatedAtDesc(w.getProduct().getId())))
                .toList();
    }

    @Transactional
    public boolean toggleWishlist(User user, Long productId) {
        var existing = wishlistRepository.findByUserIdAndProductId(user.getId(), productId);
        if (existing.isPresent()) {
            wishlistRepository.delete(existing.get());
            return false;
        }
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        wishlistRepository.save(Wishlist.builder().user(user).product(product).build());
        return true;
    }
}
