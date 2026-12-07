package com.oil.ecommerce.service;

import com.oil.ecommerce.dto.ProductRequest;
import com.oil.ecommerce.entity.Category;
import com.oil.ecommerce.entity.Product;
import com.oil.ecommerce.exception.ResourceNotFoundException;
import com.oil.ecommerce.repository.CategoryRepository;
import com.oil.ecommerce.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public Page<Product> getAllActive(Pageable pageable) {
        return productRepository.findByActiveTrue(pageable);
    }

    public Page<Product> getByCategory(Long categoryId, Pageable pageable) {
        return productRepository.findByActiveTrueAndCategoryId(categoryId, pageable);
    }

    public Page<Product> getFeatured(Pageable pageable) {
        return productRepository.findByFeaturedTrueAndActiveTrue(pageable);
    }

    public Page<Product> search(String keyword, Pageable pageable) {
        return productRepository.search(keyword, pageable);
    }

    public Product getById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    public Product create(ProductRequest req) {
        Product product = new Product();
        applyRequest(product, req);
        return productRepository.save(product);
    }

    public Product update(Long id, ProductRequest req) {
        Product product = getById(id);
        applyRequest(product, req);
        product.setUpdatedAt(LocalDateTime.now());
        return productRepository.save(product);
    }

    public void delete(Long id) {
        Product product = getById(id);
        // soft delete so past orders keep referencing it
        product.setActive(false);
        productRepository.save(product);
    }

    private void applyRequest(Product product, ProductRequest req) {
        product.setName(req.getName());
        product.setDescription(req.getDescription());
        product.setPrice(req.getPrice());
        product.setSalePrice(req.getSalePrice());
        product.setStockQuantity(req.getStockQuantity());
        product.setImageUrl(req.getImageUrl());
        product.setFeatured(req.isFeatured());
        product.setActive(req.isActive());

        if (req.getCategoryId() != null) {
            Category category = categoryRepository.findById(req.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + req.getCategoryId()));
            product.setCategory(category);
        }
    }

    public boolean isProductInStock(Product product, int quantity) {
        return product.getStockQuantity() >= quantity;
    }

    public void decreaseStock(Product product, int quantity) {
        int newStock = product.getStockQuantity() - quantity;
        product.setStockQuantity(Math.max(newStock, 0));
        productRepository.save(product);
    }
}
