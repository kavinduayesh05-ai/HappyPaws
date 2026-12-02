package com.happypaws.backend.dto.clinic;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Sent by a clinic that wants to join. Creates a PENDING clinic + disabled clinic admin. */
public record ClinicRegistrationRequest(
        // Clinic details
        @NotBlank @Size(max = 150) String clinicName,
        @NotBlank @Size(max = 50) String registrationNumber,
        @NotBlank @Size(max = 255) String address,
        @NotBlank @Size(max = 50) String district,
        @NotBlank @Size(max = 20) String phone,
        @Size(max = 2000) String servicesOffered,
        // Clinic admin account
        @NotBlank @Size(max = 100) String adminFullName,
        @NotBlank @Email @Size(max = 150) String adminEmail,
        @NotBlank @Size(min = 8, max = 72, message = "must be at least 8 characters") String adminPassword
) {}
