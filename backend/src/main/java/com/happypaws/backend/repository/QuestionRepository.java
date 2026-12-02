package com.happypaws.backend.repository;

import com.happypaws.backend.entity.Question;
import com.happypaws.backend.enums.QuestionCategory;
import com.happypaws.backend.enums.QuestionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {
    Page<Question> findByStatusNot(QuestionStatus status, Pageable pageable);
    Page<Question> findByCategoryAndStatusNot(QuestionCategory category, QuestionStatus status, Pageable pageable);
    List<Question> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<Question> findByTargetClinicIdOrderByCreatedAtDesc(Long clinicId);
}
