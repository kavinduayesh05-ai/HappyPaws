package com.happypaws.backend.repository;

import com.happypaws.backend.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    List<Conversation> findByOwnerIdOrderByLastMessageAtDesc(Long ownerId);
    List<Conversation> findByClinicIdOrderByLastMessageAtDesc(Long clinicId);
}
