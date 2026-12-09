package com.happypaws.backend.service;

import com.happypaws.backend.dto.account.*;
import com.happypaws.backend.entity.PasswordToken;
import com.happypaws.backend.entity.User;
import com.happypaws.backend.enums.Role;
import com.happypaws.backend.enums.TokenType;
import com.happypaws.backend.exception.ApiException;
import com.happypaws.backend.repository.ClinicRepository;
import com.happypaws.backend.repository.PasswordTokenRepository;
import com.happypaws.backend.repository.UserRepository;
import com.happypaws.backend.security.AppUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final UserRepository userRepository;
    private final ClinicRepository clinicRepository;
    private final PasswordTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Transactional(readOnly = true)
    public List<AccountResponse> listClinicStaff(AppUserPrincipal clinicUser) {
        return userRepository.findByClinicId(clinicUser.getClinicId())
                .stream().map(AccountResponse::from).toList();
    }

    @Transactional
    public AccountResponse addClinicStaff(AddStaffRequest req, AppUserPrincipal clinicAdmin) {
        User staff = createInvitedUser(req, Role.CLINIC_STAFF);
        staff.setClinic(clinicRepository.getReferenceById(clinicAdmin.getClinicId()));
        staff.setStaffTitle(req.title() != null ? req.title() : com.happypaws.backend.enums.StaffTitle.ASSISTANT);
        userRepository.save(staff);

        String clinicName = clinicRepository.findById(clinicAdmin.getClinicId()).orElseThrow().getName();
        sendInvite(staff, staff.getStaffTitle().inviteLabel() + " at " + clinicName);
        return AccountResponse.from(staff);
    }

    @Transactional
    public AccountResponse removeClinicStaff(Long userId, AppUserPrincipal clinicAdmin) {
        User staff = findUser(userId);
        boolean sameClinic = staff.getClinic() != null && staff.getClinic().getId().equals(clinicAdmin.getClinicId());
        if (!sameClinic || staff.getRole() != Role.CLINIC_STAFF) {
            throw ApiException.notFound("Staff member not found");
        }
        staff.setEnabled(false);
        return AccountResponse.from(staff);
    }

    @Transactional
    public AccountResponse addSystemStaff(AddStaffRequest req) {
        User staff = userRepository.save(createInvitedUser(req, Role.SYSTEM_STAFF));
        sendInvite(staff, "system staff");
        return AccountResponse.from(staff);
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> listUsers(Role role) {
        List<User> users = (role == null) ? userRepository.findAll() : userRepository.findByRole(role);
        return users.stream().map(AccountResponse::from).toList();
    }

    @Transactional
    public AccountResponse updateUser(Long id, UpdateUserRequest req, AppUserPrincipal admin) {
        User u = findUser(id);
        u.setFullName(req.fullName().trim());
        u.setPhone(req.phone());
        if (req.enabled() != null) {
            if (u.getId().equals(admin.getId()) && !req.enabled()) {
                throw ApiException.badRequest("You can't disable your own account");
            }
            u.setEnabled(req.enabled());
        }
        return AccountResponse.from(u);
    }

    @Transactional
    public void deleteUser(Long id, AppUserPrincipal admin) {
        User u = findUser(id);
        if (u.getId().equals(admin.getId())) throw ApiException.badRequest("You can't delete your own account");
        if (u.getRole() == Role.ADMIN) throw ApiException.badRequest("Admin accounts can't be deleted");
        userRepository.delete(u);
        userRepository.flush();
    }

    @Transactional
    public void setPassword(SetPasswordRequest req) {
        PasswordToken t = tokenRepository.findByToken(req.token())
                .orElseThrow(() -> ApiException.badRequest("This link is invalid"));
        if (t.isUsed()) throw ApiException.badRequest("This link has already been used");
        if (t.getExpiresAt().isBefore(LocalDateTime.now())) throw ApiException.badRequest("This link has expired");

        User u = t.getUser();
        u.setPassword(passwordEncoder.encode(req.password()));
        t.setUsed(true);
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest req) {
        userRepository.findByEmail(req.email().toLowerCase().trim())
                .filter(User::isEnabled)
                .ifPresent(u -> {
                    String token = createToken(u, TokenType.RESET_PASSWORD, LocalDateTime.now().plusMinutes(30));
                    emailService.sendPasswordReset(u.getEmail(), u.getFullName(),
                            frontendUrl + "/reset-password?token=" + token);
                });
    }

    private User createInvitedUser(AddStaffRequest req, Role role) {
        String email = req.email().toLowerCase().trim();
        if (userRepository.existsByEmail(email)) throw ApiException.conflict("Email already registered");
        return User.builder()
                .fullName(req.fullName().trim())
                .email(email)
                .phone(req.phone())
                .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                .role(role)
                .enabled(true)
                .build();
    }

    private void sendInvite(User u, String joinedAs) {
        String token = createToken(u, TokenType.SET_PASSWORD, LocalDateTime.now().plusHours(48));
        emailService.sendStaffInvite(u.getEmail(), u.getFullName(), joinedAs,
                frontendUrl + "/set-password?token=" + token);
    }

    private String createToken(User u, TokenType type, LocalDateTime expiresAt) {
        String token = UUID.randomUUID().toString();
        tokenRepository.save(PasswordToken.builder()
                .token(token).user(u).type(type).expiresAt(expiresAt).build());
        return token;
    }

    private User findUser(Long id) {
        return userRepository.findById(id).orElseThrow(() -> ApiException.notFound("User not found"));
    }
}
