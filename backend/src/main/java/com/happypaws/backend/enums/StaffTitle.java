package com.happypaws.backend.enums;

public enum StaffTitle {
    VETERINARY_SURGEON("a veterinary surgeon"),
    VET_NURSE("a vet nurse"),
    ASSISTANT("a clinic assistant");

    private final String inviteLabel;

    StaffTitle(String inviteLabel) {
        this.inviteLabel = inviteLabel;
    }

    public String inviteLabel() {
        return inviteLabel;
    }
}
