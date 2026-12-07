package com.oil.ecommerce.service;

import com.oil.ecommerce.dto.ReviewRequest;
import com.oil.ecommerce.entity.Product;
import com.oil.ecommerce.entity.Review;
import com.oil.ecommerce.entity.User;
import com.oil.ecommerce.exception.BadRequestException;
import com.oil.ecommerce.repository.ProductRepository;
import com.oil.ecommerce.repository.ReviewRepository;
import com.oil.ecommerce.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    public List<Review> getReviewsForProduct(Long productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
    }

    public Review addReview(Long userId, ReviewRequest request) {
        if (reviewRepository.existsByProductIdAndUserId(request.getProductId(), userId)) {
            throw new BadRequestException("You have already reviewed this product");
        }

        Product product = productService.getById(request.getProductId());
        User user = userRepository.getReferenceById(userId);

        Review review = new Review();
        review.setProduct(product);
        review.setUser(user);
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        Review saved = reviewRepository.save(review);

        recalculateRating(product);

        return saved;
    }

    private void recalculateRating(Product product) {
        List<Review> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(product.getId());
        double avg = reviews.stream().mapToInt(Review::getRating).average().orElse(0.0);
        product.setAverageRating(Math.round(avg * 10.0) / 10.0);
        product.setReviewCount(reviews.size());
        productRepository.save(product);
    }
}
