package com.happypaws.backend.dto.chat;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record StartConversationRequest(
        @NotNull Long clinicId,
        Long petId,
        Long questionId,
        @NotBlank @Size(max = 150) String subject,
        @NotBlank @Size(max = 5000) String message
) {}
