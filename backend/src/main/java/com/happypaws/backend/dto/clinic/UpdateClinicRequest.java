package com.happypaws.backend.dto.clinic;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateClinicRequest(
        @NotBlank @Size(max = 150) String name,
        @NotBlank @Size(max = 255) String address,
        @NotBlank @Size(max = 50) String district,
        @NotBlank @Size(max = 20) String phone,
        @Size(max = 2000) String servicesOffered
) {}
