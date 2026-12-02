package com.happypaws.backend.dto.clinic;

import com.happypaws.backend.entity.Clinic;
import com.happypaws.backend.entity.User;
import com.happypaws.backend.enums.ClinicStatus;

import java.time.LocalDateTime;

public record ClinicResponse(
        Long id,
        String name,
        String registrationNumber,
        String address,
        String district,
        String phone,
        String servicesOffered,
        ClinicStatus status,
        String staffNote,
        String reviewNote,
        String adminName,
        String adminEmail,
        LocalDateTime createdAt,
        LocalDateTime reviewedAt
) {
    public static ClinicResponse from(Clinic c, User admin) {
        return new ClinicResponse(
                c.getId(), c.getName(), c.getRegistrationNumber(), c.getAddress(), c.getDistrict(),
                c.getPhone(), c.getServicesOffered(), c.getStatus(), c.getStaffNote(), c.getReviewNote(),
                admin != null ? admin.getFullName() : null,
                admin != null ? admin.getEmail() : null,
                c.getCreatedAt(), c.getReviewedAt()
        );
    }
}
