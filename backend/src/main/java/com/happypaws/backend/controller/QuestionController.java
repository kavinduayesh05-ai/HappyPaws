package com.happypaws.backend.controller;

import com.happypaws.backend.dto.PageResponse;
import com.happypaws.backend.dto.question.QuestionDetail;
import com.happypaws.backend.dto.question.QuestionRequest;
import com.happypaws.backend.dto.question.QuestionSummary;
import com.happypaws.backend.enums.QuestionCategory;
import com.happypaws.backend.security.AppUserPrincipal;
import com.happypaws.backend.service.QuestionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/questions")
@RequiredArgsConstructor
public class QuestionController {

    private final QuestionService questionService;

    /** Public: browse questions. */
    @GetMapping
    public PageResponse<QuestionSummary> list(@RequestParam(required = false) QuestionCategory category,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "10") int size) {
        return questionService.list(category, page, size);
    }

    /** Public: one question with all clinic answers. */
    @GetMapping("/{id}")
    public QuestionDetail get(@PathVariable Long id) {
        return questionService.getDetail(id);
    }

    /** Pet owners ask a question. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('OWNER')")
    public QuestionDetail ask(@Valid @RequestBody QuestionRequest request,
                              @AuthenticationPrincipal AppUserPrincipal owner) {
        return questionService.ask(request, owner);
    }
}
