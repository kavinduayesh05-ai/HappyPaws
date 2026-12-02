package com.happypaws.backend.controller;

import com.happypaws.backend.dto.question.AnswerResponse;
import com.happypaws.backend.dto.question.QuestionDetail;
import com.happypaws.backend.dto.question.QuestionSummary;
import com.happypaws.backend.security.AppUserPrincipal;
import com.happypaws.backend.service.QuestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Pet owner actions on their own questions. */
@RestController
@RequestMapping("/api/owner")
@RequiredArgsConstructor
@PreAuthorize("hasRole('OWNER')")
public class OwnerQuestionController {

    private final QuestionService questionService;

    @GetMapping("/questions")
    public List<QuestionSummary> myQuestions(@AuthenticationPrincipal AppUserPrincipal owner) {
        return questionService.myQuestions(owner);
    }

    @PutMapping("/questions/{id}/resolve")
    public QuestionDetail resolve(@PathVariable Long id, @AuthenticationPrincipal AppUserPrincipal owner) {
        return questionService.resolve(id, owner);
    }

    @PostMapping("/answers/{answerId}/helpful")
    public AnswerResponse helpful(@PathVariable Long answerId, @AuthenticationPrincipal AppUserPrincipal owner) {
        return questionService.markHelpful(answerId, owner);
    }
}
