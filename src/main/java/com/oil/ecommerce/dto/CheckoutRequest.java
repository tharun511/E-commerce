package com.oil.ecommerce.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CheckoutRequest {

    @NotBlank
    private String shippingAddress;

    @NotBlank
    private String shippingCity;

    @NotBlank
    private String shippingZip;

    @NotBlank
    private String contactPhone;

    @NotBlank
    private String paymentMethod; // COD, CARD, UPI
}
