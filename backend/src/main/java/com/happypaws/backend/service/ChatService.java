package com.happypaws.backend.service;

import com.happypaws.backend.dto.chat.*;
import com.happypaws.backend.entity.*;
import com.happypaws.backend.enums.ClinicStatus;
import com.happypaws.backend.enums.ConversationStatus;
import com.happypaws.backend.enums.Role;
import com.happypaws.backend.exception.ApiException;
import com.happypaws.backend.repository.*;
import com.happypaws.backend.security.AppUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final ClinicRepository clinicRepository;
    private final QuestionRepository questionRepository;
    private final UserRepository userRepository;
    private final PetService petService;
    private final SimpMessagingTemplate messaging;

    @Transactional
    public ConversationSummary start(StartConversationRequest req, AppUserPrincipal owner) {
        Clinic clinic = clinicRepository.findById(req.clinicId())
                .filter(c -> c.getStatus() == ClinicStatus.APPROVED)
                .orElseThrow(() -> ApiException.notFound("Clinic not found"));

        Pet pet = req.petId() != null ? petService.findOwned(req.petId(), owner) : null;

        Question question = null;
        if (req.questionId() != null) {
            question = questionRepository.findById(req.questionId())
                    .filter(q -> q.getOwner().getId().equals(owner.getId()))
                    .orElseThrow(() -> ApiException.notFound("Question not found"));
        }

        Conversation conv = conversationRepository.save(Conversation.builder()
                .owner(userRepository.getReferenceById(owner.getId()))
                .clinic(clinic)
                .pet(pet)
                .question(question)
                .subject(req.subject().trim())
                .status(ConversationStatus.OPEN)
                .lastMessageAt(LocalDateTime.now())
                .build());

        messageRepository.save(Message.builder()
                .conversation(conv)
                .sender(userRepository.getReferenceById(owner.getId()))
                .content(req.message().trim())
                .build());

        notifyInboxes(conv);
        return toSummary(conv, owner);
    }

    @Transactional(readOnly = true)
    public List<ConversationSummary> myConversations(AppUserPrincipal user) {
        List<Conversation> list;
        if (user.getRole() == Role.OWNER) {
            list = conversationRepository.findByOwnerIdOrderByLastMessageAtDesc(user.getId());
        } else if (user.getClinicId() != null) {
            list = conversationRepository.findByClinicIdOrderByLastMessageAtDesc(user.getClinicId());
        } else {
            throw ApiException.forbidden("Only pet owners and clinic staff have conversations");
        }
        return list.stream().map(c -> toSummary(c, user)).toList();
    }

    @Transactional
    public List<MessageResponse> messages(Long conversationId, AppUserPrincipal user) {
        Conversation conv = findParticipating(conversationId, user);
        LocalDateTime now = LocalDateTime.now();
        messageRepository.findByConversationIdAndSenderIdNotAndReadAtIsNull(conv.getId(), user.getId())
                .forEach(m -> m.setReadAt(now));
        return messageRepository.findByConversationIdOrderBySentAtAsc(conv.getId())
                .stream().map(this::toMessage).toList();
    }

    @Transactional
    public MessageResponse send(Long conversationId, MessageRequest req, AppUserPrincipal user) {
        Conversation conv = findParticipating(conversationId, user);
        if (conv.getStatus() == ConversationStatus.CLOSED) {
            throw ApiException.badRequest("This conversation is closed");
        }
        Message m = messageRepository.save(Message.builder()
                .conversation(conv)
                .sender(userRepository.getReferenceById(user.getId()))
                .content(req.content().trim())
                .build());
        conv.setLastMessageAt(LocalDateTime.now());

        MessageResponse response = toMessage(messageRepository.findById(m.getId()).orElseThrow());
        messaging.convertAndSend("/topic/conversations/" + conv.getId(), response);
        notifyInboxes(conv);
        return response;
    }

    @Transactional
    public ConversationSummary close(Long conversationId, AppUserPrincipal user) {
        Conversation conv = findParticipating(conversationId, user);
        conv.setStatus(ConversationStatus.CLOSED);
        messaging.convertAndSend("/topic/conversations/" + conv.getId(),
                (Object) Map.of("type", "CLOSED", "conversationId", conv.getId()));
        notifyInboxes(conv);
        return toSummary(conv, user);
    }

    public Conversation findParticipating(Long conversationId, AppUserPrincipal user) {
        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> ApiException.notFound("Conversation not found"));
        boolean isOwner = conv.getOwner().getId().equals(user.getId());
        boolean isClinicStaff = user.getClinicId() != null && user.getClinicId().equals(conv.getClinic().getId());
        if (!isOwner && !isClinicStaff) {
            throw ApiException.notFound("Conversation not found");
        }
        return conv;
    }

    private void notifyInboxes(Conversation conv) {
        Map<String, Object> event = Map.of("type", "INBOX_UPDATED", "conversationId", conv.getId());
        messaging.convertAndSend("/topic/users/" + conv.getOwner().getId() + "/inbox", (Object) event);
        messaging.convertAndSend("/topic/clinics/" + conv.getClinic().getId() + "/inbox", (Object) event);
    }

    private ConversationSummary toSummary(Conversation c, AppUserPrincipal viewer) {
        String last = messageRepository.findFirstByConversationIdOrderBySentAtDesc(c.getId())
                .map(Message::getContent)
                .map(s -> s.length() > 80 ? s.substring(0, 80) + "…" : s)
                .orElse(null);
        long unread = messageRepository.countByConversationIdAndSenderIdNotAndReadAtIsNull(c.getId(), viewer.getId());
        return new ConversationSummary(
                c.getId(), c.getSubject(), c.getStatus(),
                c.getOwner().getId(), c.getOwner().getFullName(),
                c.getClinic().getId(), c.getClinic().getName(),
                c.getPet() != null ? c.getPet().getId() : null,
                c.getPet() != null ? c.getPet().getName() : null,
                c.getQuestion() != null ? c.getQuestion().getId() : null,
                last, c.getLastMessageAt(), unread);
    }

    private MessageResponse toMessage(Message m) {
        return new MessageResponse(
                m.getId(), m.getConversation().getId(),
                m.getSender().getId(), m.getSender().getFullName(), m.getSender().getRole(),
                m.getContent(), m.getSentAt(), m.getReadAt());
    }
}
