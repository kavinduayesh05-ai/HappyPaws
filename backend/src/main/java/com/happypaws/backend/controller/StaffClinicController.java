package com.happypaws.backend.controller;

import com.happypaws.backend.dto.clinic.ClinicResponse;
import com.happypaws.backend.dto.clinic.NoteRequest;
import com.happypaws.backend.enums.ClinicStatus;
import com.happypaws.backend.service.ClinicService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** ADMIN and SYSTEM_STAFF: view clinic requests and add review notes. */
@RestController
@RequestMapping("/api/staff/clinic-requests")
@RequiredArgsConstructor
public class StaffClinicController {

    private final ClinicService clinicService;

    @GetMapping
    public List<ClinicResponse> list(@RequestParam(required = false) ClinicStatus status) {
        return clinicService.listByStatus(status);
    }

    @GetMapping("/{id}")
    public ClinicResponse get(@PathVariable Long id) {
        return clinicService.getOne(id);
    }

    @PutMapping("/{id}/review")
    public ClinicResponse review(@PathVariable Long id, @Valid @RequestBody NoteRequest request) {
        return clinicService.addStaffNote(id, request);
    }
}
