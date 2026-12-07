package com.oil.ecommerce.controller;

import com.oil.ecommerce.config.UserPrincipal;
import com.oil.ecommerce.dto.CartRequest;
import com.oil.ecommerce.entity.CartItem;
import com.oil.ecommerce.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getCart(@AuthenticationPrincipal UserPrincipal principal) {
        List<CartItem> items = cartService.getCart(principal.getId());
        BigDecimal subtotal = cartService.calculateSubtotal(items);
        return ResponseEntity.ok(Map.of("items", items, "subtotal", subtotal));
    }

    @PostMapping
    public ResponseEntity<CartItem> addOrUpdateItem(@AuthenticationPrincipal UserPrincipal principal,
                                                    @Valid @RequestBody CartRequest request) {
        return ResponseEntity.ok(cartService.addOrUpdateItem(principal.getId(), request));
    }

    @DeleteMapping("/{cartItemId}")
    public ResponseEntity<Void> deleteItem(@AuthenticationPrincipal UserPrincipal principal,
                                           @PathVariable Long cartItemId) {
        cartService.removeItem(principal.getId(), cartItemId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> clear(@AuthenticationPrincipal UserPrincipal principal) {
        cartService.clearCart(principal.getId());
        return ResponseEntity.noContent().build();
    }
}
