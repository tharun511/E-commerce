package com.oil.ecommerce.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductRequest {

    @NotBlank
    private String name;

    private String description;

    @NotNull
    @PositiveOrZero
    private BigDecimal price;

    private BigDecimal salePrice;

    @NotNull
    @PositiveOrZero
    private Integer stockQuantity;

    private String imageUrl;

    private boolean featured;

    private boolean active = true;
    private Long categoryId;
}
