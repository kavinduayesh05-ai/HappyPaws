package com.happypaws.backend.dto.chat;

import com.happypaws.backend.enums.Role;

import java.time.LocalDateTime;

public record MessageResponse(
        Long id,
        Long conversationId,
        Long senderId,
        String senderName,
        Role senderRole,
        String content,
        LocalDateTime sentAt,
        LocalDateTime readAt
) {}
