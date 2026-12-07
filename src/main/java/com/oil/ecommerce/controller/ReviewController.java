package com.oil.ecommerce.controller;

import com.oil.ecommerce.config.UserPrincipal;
import com.oil.ecommerce.dto.ReviewRequest;
import com.oil.ecommerce.entity.Review;
import com.oil.ecommerce.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<Review>> getByProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getReviewsForProduct(productId));
    }

    @PostMapping
    public ResponseEntity<Review> addReview(@AuthenticationPrincipal UserPrincipal principal,
                                              @Valid @RequestBody ReviewRequest request) {
        return ResponseEntity.ok(reviewService.addReview(principal.getId(), request));
    }
}
