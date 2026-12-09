package com.happypaws.backend.controller;

import com.happypaws.backend.dto.account.AccountResponse;
import com.happypaws.backend.dto.account.AddStaffRequest;
import com.happypaws.backend.dto.account.UpdateUserRequest;
import com.happypaws.backend.enums.Role;
import com.happypaws.backend.security.AppUserPrincipal;
import com.happypaws.backend.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminUserController {

    private final AccountService accountService;

    @GetMapping("/users")
    public List<AccountResponse> list(@RequestParam(required = false) Role role) {
        return accountService.listUsers(role);
    }

    @PutMapping("/users/{id}")
    public AccountResponse update(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest request,
                                  @AuthenticationPrincipal AppUserPrincipal admin) {
        return accountService.updateUser(id, request, admin);
    }

    @DeleteMapping("/users/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, @AuthenticationPrincipal AppUserPrincipal admin) {
        accountService.deleteUser(id, admin);
    }

    @PostMapping("/system-staff")
    @ResponseStatus(HttpStatus.CREATED)
    public AccountResponse addSystemStaff(@Valid @RequestBody AddStaffRequest request) {
        return accountService.addSystemStaff(request);
    }
}
