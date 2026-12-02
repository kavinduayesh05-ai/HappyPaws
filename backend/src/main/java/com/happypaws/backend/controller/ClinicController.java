package com.happypaws.backend.controller;

import com.happypaws.backend.dto.clinic.ClinicRegistrationRequest;
import com.happypaws.backend.dto.clinic.ClinicResponse;
import com.happypaws.backend.dto.clinic.PublicClinicResponse;
import com.happypaws.backend.service.ClinicService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Public endpoints: anyone can send a clinic request or browse approved clinics. */
@RestController
@RequiredArgsConstructor
public class ClinicController {

    private final ClinicService clinicService;

    @PostMapping("/api/auth/clinic-request")
    @ResponseStatus(HttpStatus.CREATED)
    public ClinicResponse submitRequest(@Valid @RequestBody ClinicRegistrationRequest request) {
        return clinicService.submitRequest(request);
    }

    @GetMapping("/api/clinics")
    public List<PublicClinicResponse> listApproved() {
        return clinicService.listApproved();
    }

    @GetMapping("/api/clinics/{id}")
    public PublicClinicResponse getApproved(@PathVariable Long id) {
        return clinicService.getApproved(id);
    }
}
