package com.happypaws.backend.dto.question;

import java.util.List;

public record HiddenContent(
        List<QuestionSummary> questions,
        List<HiddenAnswer> answers
) {}
