package com.oil.ecommerce.service;

import com.oil.ecommerce.dto.CartRequest;
import com.oil.ecommerce.entity.CartItem;
import com.oil.ecommerce.entity.Product;
import com.oil.ecommerce.exception.BadRequestException;
import com.oil.ecommerce.exception.ResourceNotFoundException;
import com.oil.ecommerce.repository.CartItemRepository;
import com.oil.ecommerce.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    public List<CartItem> getCart(Long userId) {
        return cartItemRepository.findByUserId(userId);
    }

    public CartItem addOrUpdateItem(Long userId, CartRequest request) {
        Product product = productService.getById(request.getProductId());

        if (!product.isActive()) {
            throw new BadRequestException("This product is currently unavailable");
        }
        if (request.getQuantity() < 1) {
            throw new BadRequestException("Quantity must be at least 1");
        }
        if (product.getStockQuantity() < request.getQuantity()) {
            throw new BadRequestException("Only " + product.getStockQuantity() + " left in stock");
        }

        CartItem item = cartItemRepository.findByUserIdAndProductId(userId, request.getProductId())
                .orElseGet(() -> {
                    CartItem newItem = new CartItem();
                    newItem.setUser(userRepository.getReferenceById(userId));
                    newItem.setProduct(product);
                    newItem.setQuantity(0);
                    return newItem;
                });

        item.setQuantity(request.getQuantity());
        return cartItemRepository.save(item);
    }

    public void removeItem(Long userId, Long cartItemId) {
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));
        if (!item.getUser().getId().equals(userId)) {
            throw new BadRequestException("This cart item does not belong to you");
        }
        cartItemRepository.delete(item);
    }

    public void clearCart(Long userId) {
        cartItemRepository.deleteByUserId(userId);
    }

    public BigDecimal calculateSubtotal(List<CartItem> items) {
        return items.stream()
                .map(i -> effectivePrice(i.getProduct()).multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public BigDecimal effectivePrice(Product product) {
        if (product.getSalePrice() != null && product.getSalePrice().compareTo(product.getPrice()) < 0) {
            return product.getSalePrice();
        }
        return product.getPrice();
    }

    public boolean isItemInCart(List<CartItem> items, Long productId) {
        return items.stream().anyMatch(item -> item.getProduct().getId().equals(productId));
    }
}
