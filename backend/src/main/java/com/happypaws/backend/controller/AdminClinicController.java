package com.happypaws.backend.controller;

import com.happypaws.backend.dto.clinic.ClinicResponse;
import com.happypaws.backend.dto.clinic.NoteRequest;
import com.happypaws.backend.dto.clinic.UpdateClinicRequest;
import com.happypaws.backend.security.AppUserPrincipal;
import com.happypaws.backend.service.ClinicService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** ADMIN only: approve, reject, update and delete clinics. */
@RestController
@RequestMapping("/api/admin/clinics")
@RequiredArgsConstructor
public class AdminClinicController {

    private final ClinicService clinicService;

    @PutMapping("/{id}/approve")
    public ClinicResponse approve(@PathVariable Long id,
                                  @RequestBody(required = false) NoteRequest request,
                                  @AuthenticationPrincipal AppUserPrincipal admin) {
        return clinicService.approve(id, request, admin);
    }

    @PutMapping("/{id}/reject")
    public ClinicResponse reject(@PathVariable Long id,
                                 @Valid @RequestBody NoteRequest request,
                                 @AuthenticationPrincipal AppUserPrincipal admin) {
        return clinicService.reject(id, request, admin);
    }

    @PutMapping("/{id}")
    public ClinicResponse update(@PathVariable Long id, @Valid @RequestBody UpdateClinicRequest request) {
        return clinicService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        clinicService.delete(id);
    }
}
