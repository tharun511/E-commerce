package com.oil.ecommerce.service;

import com.oil.ecommerce.entity.Category;
import com.oil.ecommerce.exception.ResourceNotFoundException;
import com.oil.ecommerce.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public List<Category> getAll() {
        return categoryRepository.findAll();
    }

    public Category create(Category category) {
        if (category.getSlug() == null || category.getSlug().isBlank()) {
            category.setSlug(category.getName().toLowerCase().replaceAll("[^a-z0-9]+", "-"));
        }
        return categoryRepository.save(category);
    }

    public Category update(Long id, Category updated) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        category.setName(updated.getName());
        category.setDescription(updated.getDescription());
        if (updated.getSlug() != null && !updated.getSlug().isBlank()) {
            category.setSlug(updated.getSlug());
        }
        generateSlugIfNeeded(category);
        return categoryRepository.save(category);
    }

    private void generateSlugIfNeeded(Category category) {
        if (category.getSlug() == null || category.getSlug().isBlank()) {
            category.setSlug(category.getName().toLowerCase().replaceAll("[^a-z0-9]+", "-"));
        }
    }

    public void delete(Long id) {
        categoryRepository.deleteById(id);
    }
}
