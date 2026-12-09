package com.happypaws.backend.controller;

import com.happypaws.backend.dto.account.AccountResponse;
import com.happypaws.backend.dto.account.AddStaffRequest;
import com.happypaws.backend.security.AppUserPrincipal;
import com.happypaws.backend.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clinic/staff")
@RequiredArgsConstructor
public class ClinicStaffController {

    private final AccountService accountService;

    @GetMapping
    public List<AccountResponse> list(@AuthenticationPrincipal AppUserPrincipal user) {
        return accountService.listClinicStaff(user);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CLINIC_ADMIN')")
    public AccountResponse add(@Valid @RequestBody AddStaffRequest request,
                               @AuthenticationPrincipal AppUserPrincipal clinicAdmin) {
        return accountService.addClinicStaff(request, clinicAdmin);
    }

    @DeleteMapping("/{userId}")
    @PreAuthorize("hasRole('CLINIC_ADMIN')")
    public AccountResponse remove(@PathVariable Long userId,
                                  @AuthenticationPrincipal AppUserPrincipal clinicAdmin) {
        return accountService.removeClinicStaff(userId, clinicAdmin);
    }
}
