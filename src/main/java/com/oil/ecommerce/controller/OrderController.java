package com.oil.ecommerce.controller;

import com.oil.ecommerce.config.UserPrincipal;
import com.oil.ecommerce.dto.CheckoutRequest;
import com.oil.ecommerce.entity.Order;
import com.oil.ecommerce.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/checkout")
    public ResponseEntity<Order> checkout(@AuthenticationPrincipal UserPrincipal principal,
                                          @Valid @RequestBody CheckoutRequest request) {
        return ResponseEntity.ok(orderService.checkout(principal.getId(), request));
    }

    @GetMapping
    public ResponseEntity<List<Order>> getOrders(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(orderService.getOrdersForUser(principal.getId()));
    }

    @GetMapping("/{orderNumber}")
    public ResponseEntity<Order> getOrder(@AuthenticationPrincipal UserPrincipal principal,
                                          @PathVariable String orderNumber) {
        return ResponseEntity.ok(orderService.getOrderByNumber(orderNumber, principal.getId(), principal.isAdmin()));
    }
}
