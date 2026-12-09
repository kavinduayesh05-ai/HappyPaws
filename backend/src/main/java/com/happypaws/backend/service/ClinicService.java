package com.happypaws.backend.service;

import com.happypaws.backend.dto.clinic.*;
import com.happypaws.backend.entity.Clinic;
import com.happypaws.backend.entity.User;
import com.happypaws.backend.enums.ClinicStatus;
import com.happypaws.backend.enums.Role;
import com.happypaws.backend.exception.ApiException;
import com.happypaws.backend.repository.ClinicRepository;
import com.happypaws.backend.repository.UserRepository;
import com.happypaws.backend.security.AppUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ClinicService {

    private final ClinicRepository clinicRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    // ---------- Public ----------

    /** A clinic asks to join. The clinic admin account stays disabled until approval. */
    @Transactional
    public ClinicResponse submitRequest(ClinicRegistrationRequest req) {
        String email = req.adminEmail().toLowerCase().trim();
        String regNo = req.registrationNumber().trim();

        if (userRepository.existsByEmail(email)) {
            throw ApiException.conflict("Email already registered");
        }
        if (clinicRepository.existsByRegistrationNumber(regNo)) {
            throw ApiException.conflict("A clinic with this registration number already exists");
        }

        Clinic clinic = clinicRepository.save(Clinic.builder()
                .name(req.clinicName().trim())
                .registrationNumber(regNo)
                .address(req.address().trim())
                .district(req.district().trim())
                .phone(req.phone().trim())
                .servicesOffered(req.servicesOffered())
                .status(ClinicStatus.PENDING)
                .build());

        User admin = userRepository.save(User.builder()
                .fullName(req.adminFullName().trim())
                .email(email)
                .password(passwordEncoder.encode(req.adminPassword()))
                .role(Role.CLINIC_ADMIN)
                .clinic(clinic)
                .enabled(false)          // can't log in until approved
                .build());

        emailService.sendClinicRequestReceived(admin.getEmail(), admin.getFullName(), clinic.getName());
        emailService.sendNewClinicRequestToAdmin(clinic.getName(), clinic.getDistrict());
        return ClinicResponse.from(clinic, admin);
    }

    @Transactional(readOnly = true)
    public List<PublicClinicResponse> listApproved() {
        return clinicRepository.findByStatus(ClinicStatus.APPROVED).stream()
                .map(PublicClinicResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public PublicClinicResponse getApproved(Long id) {
        Clinic c = find(id);
        if (c.getStatus() != ClinicStatus.APPROVED) throw ApiException.notFound("Clinic not found");
        return PublicClinicResponse.from(c);
    }

    // ---------- Admin + system staff ----------

    @Transactional(readOnly = true)
    public List<ClinicResponse> listByStatus(ClinicStatus status) {
        List<Clinic> clinics = status == null ? clinicRepository.findAll() : clinicRepository.findByStatus(status);
        return clinics.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ClinicResponse getOne(Long id) {
        return toResponse(find(id));
    }

    /** System staff add a review note (e.g. recommend approval). */
    @Transactional
    public ClinicResponse addStaffNote(Long id, NoteRequest req) {
        Clinic c = find(id);
        if (c.getStatus() != ClinicStatus.PENDING) throw ApiException.badRequest("Only pending requests can be reviewed");
        c.setStaffNote(req.note());
        return toResponse(c);
    }

    // ---------- Admin only ----------

    @Transactional
    public ClinicResponse approve(Long id, NoteRequest req, AppUserPrincipal adminPrincipal) {
        Clinic c = find(id);
        if (c.getStatus() == ClinicStatus.APPROVED) throw ApiException.badRequest("Clinic is already approved");

        c.setStatus(ClinicStatus.APPROVED);
        c.setReviewNote(req != null ? req.note() : null);
        c.setReviewedBy(userRepository.getReferenceById(adminPrincipal.getId()));
        c.setReviewedAt(LocalDateTime.now());

        // Enable the clinic admin so they can log in
        userRepository.findFirstByClinicIdAndRole(c.getId(), Role.CLINIC_ADMIN)
                .ifPresent(u -> u.setEnabled(true));

        userRepository.findFirstByClinicIdAndRole(c.getId(), Role.CLINIC_ADMIN)
                .ifPresent(u -> emailService.sendClinicApproved(u.getEmail(), u.getFullName(), c.getName(), c.getReviewNote()));
        return toResponse(c);
    }

    @Transactional
    public ClinicResponse reject(Long id, NoteRequest req, AppUserPrincipal adminPrincipal) {
        Clinic c = find(id);
        if (req == null || req.note() == null || req.note().isBlank()) {
            throw ApiException.badRequest("A reason is required when rejecting");
        }
        c.setStatus(ClinicStatus.REJECTED);
        c.setReviewNote(req.note());
        c.setReviewedBy(userRepository.getReferenceById(adminPrincipal.getId()));
        c.setReviewedAt(LocalDateTime.now());

        // Make sure nobody from this clinic can log in
        userRepository.findByClinicId(c.getId()).forEach(u -> u.setEnabled(false));

        userRepository.findFirstByClinicIdAndRole(c.getId(), Role.CLINIC_ADMIN)
                .ifPresent(u -> emailService.sendClinicRejected(u.getEmail(), u.getFullName(), c.getName(), c.getReviewNote()));
        return toResponse(c);
    }

    @Transactional
    public ClinicResponse update(Long id, UpdateClinicRequest req) {
        Clinic c = find(id);
        c.setName(req.name().trim());
        c.setAddress(req.address().trim());
        c.setDistrict(req.district().trim());
        c.setPhone(req.phone().trim());
        c.setServicesOffered(req.servicesOffered());
        return toResponse(c);
    }

    /** Deletes the clinic and its user accounts. */
    @Transactional
    public void delete(Long id) {
        Clinic c = find(id);
        userRepository.deleteAll(userRepository.findByClinicId(c.getId()));
        clinicRepository.delete(c);
    }

    // ---------- helpers ----------

    private Clinic find(Long id) {
        return clinicRepository.findById(id).orElseThrow(() -> ApiException.notFound("Clinic not found"));
    }

    private ClinicResponse toResponse(Clinic c) {
        User admin = userRepository.findFirstByClinicIdAndRole(c.getId(), Role.CLINIC_ADMIN).orElse(null);
        return ClinicResponse.from(c, admin);
    }
}
