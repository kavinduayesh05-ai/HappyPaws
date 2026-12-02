package com.happypaws.backend.dto.question;

import com.happypaws.backend.enums.QuestionCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record QuestionRequest(
        @NotBlank @Size(min = 10, max = 200) String title,
        @NotBlank @Size(min = 20, max = 5000) String description,
        @NotNull QuestionCategory category,
        Long petId,            // optional: which of my pets
        Long targetClinicId    // optional: null = ask all clinics
) {}
