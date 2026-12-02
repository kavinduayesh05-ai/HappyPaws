package com.happypaws.backend.enums;

public enum QuestionStatus {
    OPEN,       // no answers yet
    ANSWERED,   // at least one clinic answered
    RESOLVED,   // owner marked it solved
    HIDDEN      // removed by moderation
}
