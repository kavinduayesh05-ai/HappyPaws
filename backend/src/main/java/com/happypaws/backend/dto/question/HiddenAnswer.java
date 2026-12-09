package com.happypaws.backend.dto.question;

import java.time.LocalDateTime;

public record HiddenAnswer(
        Long id,
        String content,
        String authorName,
        String clinicName,
        Long questionId,
        String questionTitle,
        LocalDateTime createdAt
) {}
