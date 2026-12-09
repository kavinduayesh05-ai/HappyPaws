package com.happypaws.backend.dto.question;

import com.happypaws.backend.enums.Role;
import com.happypaws.backend.enums.StaffTitle;

import java.time.LocalDateTime;

public record ReplyResponse(
        Long id,
        String content,
        Long authorId,
        String authorName,
        Role authorRole,
        StaffTitle authorTitle,
        LocalDateTime createdAt
) {}
