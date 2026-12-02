package com.happypaws.backend.dto.auth;

public record AuthResponse(
        String token,
        long expiresInMs,
        UserResponse user
) {}
