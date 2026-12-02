package com.happypaws.backend.controller;

import com.happypaws.backend.dto.question.AnswerResponse;
import com.happypaws.backend.dto.question.ContentRequest;
import com.happypaws.backend.dto.question.QuestionSummary;
import com.happypaws.backend.security.AppUserPrincipal;
import com.happypaws.backend.service.QuestionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** CLINIC_ADMIN and CLINIC_STAFF (secured by the /api/clinic/** rule). */
@RestController
@RequestMapping("/api/clinic/questions")
@RequiredArgsConstructor
public class ClinicQuestionController {

    private final QuestionService questionService;

    @GetMapping("/inbox")
    public List<QuestionSummary> inbox(@AuthenticationPrincipal AppUserPrincipal staff) {
        return questionService.clinicInbox(staff);
    }

    /** Answer a question by commenting on it. */
    @PostMapping("/{questionId}/answers")
    @ResponseStatus(HttpStatus.CREATED)
    public AnswerResponse answer(@PathVariable Long questionId,
                                 @Valid @RequestBody ContentRequest request,
                                 @AuthenticationPrincipal AppUserPrincipal staff) {
        return questionService.answer(questionId, request, staff);
    }
}
