package com.happypaws.backend.controller;

import com.happypaws.backend.dto.account.ForgotPasswordRequest;
import com.happypaws.backend.dto.account.SetPasswordRequest;
import com.happypaws.backend.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class PasswordController {

    private final AccountService accountService;

    @PostMapping("/set-password")
    public Map<String, String> setPassword(@Valid @RequestBody SetPasswordRequest request) {
        accountService.setPassword(request);
        return Map.of("message", "Password saved. You can now log in.");
    }

    @PostMapping("/forgot-password")
    public Map<String, String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        accountService.forgotPassword(request);
        return Map.of("message", "If that email is registered, a reset link has been sent.");
    }
}
