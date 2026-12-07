package com.oil.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.Set;

@Data
@AllArgsConstructor
public class JwtResponse {
    private String token;
    private Long userId;
    private String fullName;
    private String email;
    private Set<String> roles;
}
