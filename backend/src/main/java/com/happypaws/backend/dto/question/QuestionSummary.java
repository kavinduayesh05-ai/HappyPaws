package com.happypaws.backend.dto.question;

import com.happypaws.backend.enums.QuestionCategory;
import com.happypaws.backend.enums.QuestionStatus;

import java.time.LocalDateTime;

/** Short version for lists. */
public record QuestionSummary(
        Long id,
        String title,
        String excerpt,
        QuestionCategory category,
        QuestionStatus status,
        String authorName,
        String petName,
        String petBreed,
        Long targetClinicId,
        String targetClinicName,
        long answerCount,
        LocalDateTime createdAt
) {}
