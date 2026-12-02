package com.happypaws.backend.repository;

import com.happypaws.backend.entity.Clinic;
import com.happypaws.backend.enums.ClinicStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ClinicRepository extends JpaRepository<Clinic, Long> {
    List<Clinic> findByStatus(ClinicStatus status);
    boolean existsByRegistrationNumber(String registrationNumber);
}
