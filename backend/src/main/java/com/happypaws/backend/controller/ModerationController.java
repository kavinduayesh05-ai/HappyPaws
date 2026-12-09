package com.happypaws.backend.controller;

import com.happypaws.backend.dto.question.HiddenContent;
import com.happypaws.backend.service.QuestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/staff")
@RequiredArgsConstructor
public class ModerationController {

    private final QuestionService questionService;

    @GetMapping("/moderation/hidden")
    public HiddenContent hidden() {
        return questionService.hiddenContent();
    }

    @PutMapping("/questions/{id}/hide")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void hideQuestion(@PathVariable Long id) {
        questionService.hideQuestion(id);
    }

    @PutMapping("/questions/{id}/restore")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void restoreQuestion(@PathVariable Long id) {
        questionService.restoreQuestion(id);
    }

    @PutMapping("/answers/{id}/hide")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void hideAnswer(@PathVariable Long id) {
        questionService.hideAnswer(id);
    }

    @PutMapping("/answers/{id}/restore")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void restoreAnswer(@PathVariable Long id) {
        questionService.restoreAnswer(id);
    }
}
