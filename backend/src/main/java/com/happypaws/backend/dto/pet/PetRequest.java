package com.happypaws.backend.dto.pet;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record PetRequest(
        @NotBlank @Size(max = 60) String name,
        @NotBlank @Size(max = 30) String species,
        @Size(max = 60) String breed,
        @PastOrPresent LocalDate birthDate,
        @Positive @Max(200) Double weightKg,
        @Size(max = 10) String gender,
        Boolean vaccinated
) {}
