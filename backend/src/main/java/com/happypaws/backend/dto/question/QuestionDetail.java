package com.happypaws.backend.dto.question;

import com.happypaws.backend.dto.pet.PetResponse;
import com.happypaws.backend.enums.QuestionCategory;
import com.happypaws.backend.enums.QuestionStatus;

import java.time.LocalDateTime;
import java.util.List;

/** Full question page: question + pet + all clinic answers. */
public record QuestionDetail(
        Long id,
        String title,
        String description,
        QuestionCategory category,
        QuestionStatus status,
        Long authorId,
        String authorName,
        PetResponse pet,
        Long targetClinicId,
        String targetClinicName,
        LocalDateTime createdAt,
        List<AnswerResponse> answers
) {}
