package com.happypaws.backend.dto.chat;

import com.happypaws.backend.enums.ConversationStatus;

import java.time.LocalDateTime;

public record ConversationSummary(
        Long id,
        String subject,
        ConversationStatus status,
        Long ownerId,
        String ownerName,
        Long clinicId,
        String clinicName,
        Long petId,
        String petName,
        Long questionId,
        String lastMessage,
        LocalDateTime lastMessageAt,
        long unreadCount
) {}
