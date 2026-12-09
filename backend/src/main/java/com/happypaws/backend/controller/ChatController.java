package com.happypaws.backend.controller;

import com.happypaws.backend.dto.chat.*;
import com.happypaws.backend.security.AppUserPrincipal;
import com.happypaws.backend.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/conversations")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('OWNER')")
    public ConversationSummary start(@Valid @RequestBody StartConversationRequest request,
                                     @AuthenticationPrincipal AppUserPrincipal owner) {
        return chatService.start(request, owner);
    }

    @GetMapping
    public List<ConversationSummary> list(@AuthenticationPrincipal AppUserPrincipal user) {
        return chatService.myConversations(user);
    }

    @GetMapping("/{id}/messages")
    public List<MessageResponse> messages(@PathVariable Long id,
                                          @AuthenticationPrincipal AppUserPrincipal user) {
        return chatService.messages(id, user);
    }

    @PostMapping("/{id}/messages")
    @ResponseStatus(HttpStatus.CREATED)
    public MessageResponse send(@PathVariable Long id,
                                @Valid @RequestBody MessageRequest request,
                                @AuthenticationPrincipal AppUserPrincipal user) {
        return chatService.send(id, request, user);
    }

    @PutMapping("/{id}/close")
    public ConversationSummary close(@PathVariable Long id,
                                     @AuthenticationPrincipal AppUserPrincipal user) {
        return chatService.close(id, user);
    }
}
