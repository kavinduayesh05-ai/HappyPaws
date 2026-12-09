package com.happypaws.backend.dto.question;

import com.happypaws.backend.enums.StaffTitle;

import java.time.LocalDateTime;
import java.util.List;

public record AnswerResponse(
        Long id,
        String content,
        Long authorId,
        String authorName,
        StaffTitle authorTitle,
        Long clinicId,
        String clinicName,
        int helpfulCount,
        LocalDateTime createdAt,
        List<ReplyResponse> replies
) {}
