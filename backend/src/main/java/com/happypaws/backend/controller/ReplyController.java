package com.happypaws.backend.controller;

import com.happypaws.backend.dto.question.ContentRequest;
import com.happypaws.backend.dto.question.ReplyResponse;
import com.happypaws.backend.security.AppUserPrincipal;
import com.happypaws.backend.service.QuestionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Follow-up replies under an answer (question owner or answering clinic). */
@RestController
@RequestMapping("/api/answers")
@RequiredArgsConstructor
public class ReplyController {

    private final QuestionService questionService;

    @PostMapping("/{answerId}/replies")
    @ResponseStatus(HttpStatus.CREATED)
    public ReplyResponse reply(@PathVariable Long answerId,
                               @Valid @RequestBody ContentRequest request,
                               @AuthenticationPrincipal AppUserPrincipal user) {
        return questionService.reply(answerId, request, user);
    }
}
