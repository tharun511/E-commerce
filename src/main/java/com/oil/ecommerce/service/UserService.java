package com.oil.ecommerce.service;

import com.oil.ecommerce.config.UserPrincipal;
import com.oil.ecommerce.dto.JwtResponse;
import com.oil.ecommerce.dto.LoginRequest;
import com.oil.ecommerce.dto.RegisterRequest;
import com.oil.ecommerce.entity.User;
import com.oil.ecommerce.exception.BadRequestException;
import com.oil.ecommerce.repository.UserRepository;
import com.oil.ecommerce.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public JwtResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("An account with this email already exists");
        }

        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail().toLowerCase());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRoles(Set.of("ROLE_CUSTOMER"));

        userRepository.save(user);

        UserPrincipal principal = new UserPrincipal(user);
        String token = jwtUtil.generateToken(principal);

        return new JwtResponse(token, user.getId(), user.getFullName(), user.getEmail(), user.getRoles());
    }

    public JwtResponse login(LoginRequest request) {
        var authToken = new UsernamePasswordAuthenticationToken(
                request.getEmail().toLowerCase(), request.getPassword());
        authenticationManager.authenticate(authToken);

        User user = userRepository.findByEmail(request.getEmail().toLowerCase())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        UserPrincipal principal = new UserPrincipal(user);
        String token = jwtUtil.generateToken(principal);

        return new JwtResponse(token, user.getId(), user.getFullName(), user.getEmail(), user.getRoles());
    }
}
