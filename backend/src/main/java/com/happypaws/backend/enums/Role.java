package com.happypaws.backend.enums;

public enum Role {
    ADMIN,          // system owner: approves clinics, manages everything
    SYSTEM_STAFF,   // helps the admin: reviews requests, moderates
    CLINIC_ADMIN,   // manages one clinic and its staff
    CLINIC_STAFF,   // vet/nurse who answers questions for a clinic
    OWNER           // pet owner
}
