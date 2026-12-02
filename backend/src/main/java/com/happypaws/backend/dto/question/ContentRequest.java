package com.happypaws.backend.dto.question;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Body for answers and replies. */
public record ContentRequest(
        @NotBlank @Size(max = 5000) String content
) {}
