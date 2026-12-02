package com.happypaws.backend.config;

import com.happypaws.backend.entity.User;
import com.happypaws.backend.enums.Role;
import com.happypaws.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Creates the first ADMIN account when the app starts, if there isn't one yet. */
@Slf4j
@Component
@RequiredArgsConstructor
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.name}")
    private String adminName;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        if (!userRepository.findByRole(Role.ADMIN).isEmpty()) {
            return; // admin already exists: do nothing
        }
        if (adminPassword == null || adminPassword.isBlank()) {
            log.warn("No admin exists and app.admin.password is not set. Skipping admin creation.");
            return;
        }
        User admin = User.builder()
                .fullName(adminName)
                .email(adminEmail.toLowerCase().trim())
                .password(passwordEncoder.encode(adminPassword))
                .role(Role.ADMIN)
                .enabled(true)
                .build();
        userRepository.save(admin);
        log.info("Created default admin account: {}", adminEmail);
    }
}
