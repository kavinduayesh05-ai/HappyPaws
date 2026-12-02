package com.happypaws.backend.dto.question;

import java.time.LocalDateTime;
import java.util.List;

/** A clinic's comment on a question, with its follow-up replies. */
public record AnswerResponse(
        Long id,
        String content,
        Long authorId,
        String authorName,
        Long clinicId,
        String clinicName,
        int helpfulCount,
        LocalDateTime createdAt,
        List<ReplyResponse> replies
) {}
