package com.happypaws.backend.dto.auth;

import com.happypaws.backend.entity.User;
import com.happypaws.backend.enums.Role;

public record UserResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        Role role,
        Long clinicId,
        String clinicName
) {
    public static UserResponse from(User u) {
        return new UserResponse(
                u.getId(), u.getFullName(), u.getEmail(), u.getPhone(), u.getRole(),
                u.getClinic() != null ? u.getClinic().getId() : null,
                u.getClinic() != null ? u.getClinic().getName() : null
        );
    }
}
