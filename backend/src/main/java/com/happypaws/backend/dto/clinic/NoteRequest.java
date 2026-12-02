package com.happypaws.backend.dto.clinic;

import jakarta.validation.constraints.Size;

/** Used for staff review notes, approval notes and rejection reasons. */
public record NoteRequest(
        @Size(max = 2000) String note
) {}
