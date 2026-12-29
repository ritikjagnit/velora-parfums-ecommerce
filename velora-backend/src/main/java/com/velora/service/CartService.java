package com.velora.service;

import com.velora.dto.CartDtos;
import com.velora.entity.*;
import com.velora.exception.ApiException;
import com.velora.repository.CartItemRepository;
import com.velora.repository.CartRepository;
import com.velora.repository.CouponRepository;
import com.velora.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;

    private static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("499.00");
    private static final BigDecimal FLAT_SHIPPING_FEE = new BigDecimal("49.00");

    @Transactional
    public CartDtos.CartDto getCart(User user) {
        Cart cart = getOrCreateCart(user);
        return toCartDto(cart);
    }

    @Transactional
    public CartDtos.CartDto addItem(User user, CartDtos.AddToCartRequest request) {
        Cart cart = getOrCreateCart(user);
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));

        if (!Boolean.TRUE.equals(product.getIsActive())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Product is currently unavailable");
        }
        if (product.getStockQuantity() < request.getQuantity()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Insufficient stock available");
        }

        CartItem item = cartItemRepository.findByCartIdAndProductIdAndPackSize(
                cart.getId(), product.getId(), request.getPackSize()
        ).orElse(null);

        if (item != null) {
            int newQty = item.getQuantity() + request.getQuantity();
            if (newQty > product.getStockQuantity()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Requested quantity exceeds available stock");
            }
            item.setQuantity(newQty);
            item.setUnitPrice(product.getEffectivePrice());
        } else {
            item = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .packSize(request.getPackSize())
                    .quantity(request.getQuantity())
                    .unitPrice(product.getEffectivePrice())
                    .build();
            cart.getItems().add(item);
        }

        cartRepository.save(cart);
        return toCartDto(cart);
    }

    @Transactional
    public CartDtos.CartDto updateItem(User user, Long itemId, CartDtos.UpdateCartItemRequest request) {
        Cart cart = getOrCreateCart(user);
        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cart item not found"));

        if (request.getQuantity() > item.getProduct().getStockQuantity()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Requested quantity exceeds available stock");
        }
        item.setQuantity(request.getQuantity());
        item.setUnitPrice(item.getProduct().getEffectivePrice());
        cartRepository.save(cart);
        return toCartDto(cart);
    }

    @Transactional
    public CartDtos.CartDto removeItem(User user, Long itemId) {
        Cart cart = getOrCreateCart(user);
        cart.getItems().removeIf(i -> i.getId().equals(itemId));
        cartRepository.save(cart);
        return toCartDto(cart);
    }

    @Transactional
    public CartDtos.CartDto applyCoupon(User user, String code) {
        Cart cart = getOrCreateCart(user);
        Coupon coupon = validateCoupon(code, calculateSubtotal(cart));
        cart.setCouponCode(coupon.getCode());
        cartRepository.save(cart);
        return toCartDto(cart);
    }

    @Transactional
    public CartDtos.CartDto removeCoupon(User user) {
        Cart cart = getOrCreateCart(user);
        cart.setCouponCode(null);
        cartRepository.save(cart);
        return toCartDto(cart);
    }

    @Transactional
    public void clearCart(User user) {
        Cart cart = getOrCreateCart(user);
        cart.getItems().clear();
        cart.setCouponCode(null);
        cartRepository.save(cart);
    }

    public Cart getOrCreateCart(User user) {
        return cartRepository.findByUserId(user.getId())
                .orElseGet(() -> cartRepository.save(Cart.builder().user(user).build()));
    }

    public Coupon validateCoupon(String code, BigDecimal subtotal) {
        Coupon coupon = couponRepository.findByCodeIgnoreCase(code.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid coupon code"));

        if (!Boolean.TRUE.equals(coupon.getIsActive())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This coupon is no longer active");
        }
        if (coupon.getExpiresAt() != null && coupon.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This coupon has expired");
        }
        if (coupon.getUsageLimit() != null && coupon.getUsedCount() >= coupon.getUsageLimit()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Coupon usage limit reached");
        }
        if (subtotal.compareTo(coupon.getMinOrderAmount()) < 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Minimum order amount of ₹" + coupon.getMinOrderAmount() + " required");
        }
        return coupon;
    }

    public BigDecimal calculateDiscount(Coupon coupon, BigDecimal subtotal) {
        if (coupon == null) return BigDecimal.ZERO;
        BigDecimal discount;
        if ("PERCENTAGE".equalsIgnoreCase(coupon.getDiscountType())) {
            discount = subtotal.multiply(coupon.getDiscountValue())
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
            if (coupon.getMaxDiscountAmount() != null && discount.compareTo(coupon.getMaxDiscountAmount()) > 0) {
                discount = coupon.getMaxDiscountAmount();
            }
        } else {
            discount = coupon.getDiscountValue();
        }
        return discount.min(subtotal);
    }

    public BigDecimal calculateShipping(BigDecimal subtotalAfterDiscount) {
        if (subtotalAfterDiscount.compareTo(BigDecimal.ZERO) <= 0) return BigDecimal.ZERO;
        return subtotalAfterDiscount.compareTo(FREE_SHIPPING_THRESHOLD) >= 0 ? BigDecimal.ZERO : FLAT_SHIPPING_FEE;
    }

    private BigDecimal calculateSubtotal(Cart cart) {
        return cart.getItems().stream()
                .map(i -> i.getProduct().getEffectivePrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private CartDtos.CartDto toCartDto(Cart cart) {
        List<CartDtos.CartItemDto> items = cart.getItems().stream().map(i -> {
            BigDecimal currentPrice = i.getProduct().getEffectivePrice();
            String image = i.getProduct().getImages().stream()
                    .findFirst()
                    .map(ProductImage::getImageUrl)
                    .orElse("");
            return CartDtos.CartItemDto.builder()
                    .id(i.getId())
                    .productId(i.getProduct().getId())
                    .productName(i.getProduct().getName())
                    .productSlug(i.getProduct().getSlug())
                    .productImage(image)
                    .packSize(i.getPackSize())
                    .quantity(i.getQuantity())
                    .unitPrice(currentPrice)
                    .lineTotal(currentPrice.multiply(BigDecimal.valueOf(i.getQuantity())))
                    .availableStock(i.getProduct().getStockQuantity())
                    .build();
        }).toList();

        BigDecimal subtotal = items.stream()
                .map(CartDtos.CartItemDto::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal discount = BigDecimal.ZERO;
        String activeCoupon = cart.getCouponCode();
        if (activeCoupon != null && !activeCoupon.isBlank() && subtotal.compareTo(BigDecimal.ZERO) > 0) {
            try {
                Coupon coupon = validateCoupon(activeCoupon, subtotal);
                discount = calculateDiscount(coupon, subtotal);
            } catch (ApiException ex) {
                activeCoupon = null;
            }
        }

        BigDecimal afterDiscount = subtotal.subtract(discount).max(BigDecimal.ZERO);
        BigDecimal shipping = calculateShipping(afterDiscount);
        BigDecimal total = afterDiscount.add(shipping);
        int totalItems = items.stream().mapToInt(CartDtos.CartItemDto::getQuantity).sum();

        return CartDtos.CartDto.builder()
                .id(cart.getId())
                .items(items)
                .couponCode(activeCoupon)
                .subtotal(subtotal)
                .discountAmount(discount)
                .shippingAmount(shipping)
                .totalAmount(total)
                .totalItems(totalItems)
                .build();
    }
}
