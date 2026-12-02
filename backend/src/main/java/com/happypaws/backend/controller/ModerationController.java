package com.happypaws.backend.controller;

import com.happypaws.backend.service.QuestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/** ADMIN and SYSTEM_STAFF (secured by the /api/staff/** rule). */
@RestController
@RequestMapping("/api/staff")
@RequiredArgsConstructor
public class ModerationController {

    private final QuestionService questionService;

    @PutMapping("/questions/{id}/hide")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void hideQuestion(@PathVariable Long id) {
        questionService.hideQuestion(id);
    }

    @PutMapping("/answers/{id}/hide")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void hideAnswer(@PathVariable Long id) {
        questionService.hideAnswer(id);
    }
}
