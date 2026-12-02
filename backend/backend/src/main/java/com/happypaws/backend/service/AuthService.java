package com.happypaws.backend.service;

import com.happypaws.backend.dto.auth.*;
import com.happypaws.backend.entity.User;
import com.happypaws.backend.enums.Role;
import com.happypaws.backend.exception.ApiException;
import com.happypaws.backend.repository.UserRepository;
import com.happypaws.backend.security.AppUserPrincipal;
import com.happypaws.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse registerOwner(RegisterOwnerRequest req) {
        String email = req.email().toLowerCase().trim();
        if (userRepository.existsByEmail(email)) {
            throw ApiException.conflict("Email already registered");
        }
        User user = User.builder()
                .fullName(req.fullName().trim())
                .email(email)
                .password(passwordEncoder.encode(req.password()))
                .phone(req.phone())
                .role(Role.OWNER)
                .enabled(true)
                .build();
        userRepository.save(user);
        return buildResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String email = req.email().toLowerCase().trim();
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, req.password()));
        AppUserPrincipal principal = (AppUserPrincipal) auth.getPrincipal();
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> ApiException.notFound("User not found"));
        return buildResponse(user);
    }

    @Transactional(readOnly = true)
    public UserResponse me(AppUserPrincipal principal) {
        return userRepository.findById(principal.getId())
                .map(UserResponse::from)
                .orElseThrow(() -> ApiException.notFound("User not found"));
    }

    private AuthResponse buildResponse(User user) {
        String token = jwtService.generateToken(new AppUserPrincipal(user));
        return new AuthResponse(token, jwtService.getExpirationMs(), UserResponse.from(user));
    }
}
