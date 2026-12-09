package com.happypaws.backend.repository;

import com.happypaws.backend.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findByConversationIdOrderBySentAtAsc(Long conversationId);
    Optional<Message> findFirstByConversationIdOrderBySentAtDesc(Long conversationId);
    long countByConversationIdAndSenderIdNotAndReadAtIsNull(Long conversationId, Long userId);
    List<Message> findByConversationIdAndSenderIdNotAndReadAtIsNull(Long conversationId, Long userId);
}
