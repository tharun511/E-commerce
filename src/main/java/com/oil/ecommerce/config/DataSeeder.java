package com.oil.ecommerce.config;

import com.oil.ecommerce.entity.Category;
import com.oil.ecommerce.entity.Product;
import com.oil.ecommerce.entity.User;
import com.oil.ecommerce.repository.CategoryRepository;
import com.oil.ecommerce.repository.ProductRepository;
import com.oil.ecommerce.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Set;

/**
 * Seeds a default admin account and a starter catalog the first time the app runs
 * against an empty database, so the site is usable immediately.
 *
 * Default admin login: admin@oil.com / Admin@123
 * IMPORTANT: change this password after first login in a real deployment.
 */
@Component
@RequiredArgsConstructor
public class DataSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        seedAdmin();
        seedCatalog();
    }

    private void seedAdmin() {
        if (userRepository.existsByEmail("admin@oil.com")) {
            return;
        }
        User admin = new User();
        admin.setFullName("Store Admin");
        admin.setEmail("admin@oil.com");
        admin.setPassword(passwordEncoder.encode("Admin@123"));
        admin.setRoles(Set.of("ROLE_ADMIN", "ROLE_CUSTOMER"));
        userRepository.save(admin);
    }

    private void seedCatalog() {
        if (categoryRepository.count() > 0) {
            return;
        }

        Category cooking = categoryRepository.save(cat("Cooking Oils", "cooking-oils"));
        Category premium = categoryRepository.save(cat("Premium Oils", "premium-oils"));
        Category wellness = categoryRepository.save(cat("Wellness Oils", "wellness-oils"));

        Product p1 = product(
                "Wood Pressed Groundnut Oil (1L)",
                "100% natural cold pressed groundnut oil rich in flavor and nutrients. Ideal for daily cooking.",
                new BigDecimal("349"),
                new BigDecimal("319"),
                100,
                cooking,
                true);
        p1.setImageUrl("/images/wpgo.webp");
        productRepository.save(p1);

        Product p2 = product(
                "Cold Pressed Sesame Oil (1L)",
                "Traditional wood pressed sesame oil with authentic aroma and natural goodness.",
                new BigDecimal("399"),
                null,
                80,
                cooking,
                true);
        p2.setImageUrl("/images/cpso.webp");
        productRepository.save(p2);

        Product p3 = product(
                "Virgin Coconut Oil (1L)",
                "Pure coconut oil extracted without heat or chemicals to retain nutrients.",
                new BigDecimal("449"),
                new BigDecimal("419"),
                60,
                premium,
                true);
        p3.setImageUrl("/images/vco.webp");
        productRepository.save(p3);

        Product p4 = product(
                "Cold Pressed Mustard Oil (1L)",
                "Rich, pungent mustard oil traditionally extracted for healthy cooking.",
                new BigDecimal("329"),
                null,
                90,
                cooking,
                false);
        p4.setImageUrl("/images/mustard-oil.webp");
        productRepository.save(p4);

        Product p5 = product(
                "Sunflower Cold Pressed Oil (1L)",
                "Light and healthy cooking oil with natural vitamin E and essential nutrients.",
                new BigDecimal("299"),
                new BigDecimal("279"),
                120,
                wellness,
                true);
        p5.setImageUrl("/images/scpo.webp");
        productRepository.save(p5);

        Product p6 = product(
                "Organic Almond Oil (500ml)",
                "Premium cold pressed almond oil for cooking, skincare and wellness.",
                new BigDecimal("599"),
                null,
                40,
                premium,
                false);
        p6.setImageUrl("/images/almond-oil.webp");
        productRepository.save(p6);
    }

    private Category cat(String name, String slug) {
        Category c = new Category();
        c.setName(name);
        c.setSlug(slug);
        return c;
    }

    private Product product(String name, String description, BigDecimal price,
                            BigDecimal salePrice, int stock,
                            Category category, boolean featured) {

        Product p = new Product();
        p.setName(name);
        p.setDescription(description);
        p.setPrice(price);
        p.setSalePrice(salePrice);
        p.setStockQuantity(stock);
        p.setCategory(category);
        p.setFeatured(featured);
        p.setActive(true);

        return p;
    }
}