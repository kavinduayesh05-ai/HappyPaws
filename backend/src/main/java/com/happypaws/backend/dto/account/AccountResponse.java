package com.happypaws.backend.dto.account;

import com.happypaws.backend.entity.User;
import com.happypaws.backend.enums.Role;
import com.happypaws.backend.enums.StaffTitle;

import java.time.LocalDateTime;

public record AccountResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        Role role,
        boolean enabled,
        Long clinicId,
        String clinicName,
        LocalDateTime createdAt,
        StaffTitle staffTitle
) {
    public static AccountResponse from(User u) {
        return new AccountResponse(u.getId(), u.getFullName(), u.getEmail(), u.getPhone(), u.getRole(),
                u.isEnabled(),
                u.getClinic() != null ? u.getClinic().getId() : null,
                u.getClinic() != null ? u.getClinic().getName() : null,
                u.getCreatedAt(),
                u.getStaffTitle());
    }
}
