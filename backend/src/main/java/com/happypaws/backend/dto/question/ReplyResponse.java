package com.happypaws.backend.dto.question;

import com.happypaws.backend.enums.Role;

import java.time.LocalDateTime;

public record ReplyResponse(
        Long id,
        String content,
        Long authorId,
        String authorName,
        Role authorRole,
        LocalDateTime createdAt
) {}
