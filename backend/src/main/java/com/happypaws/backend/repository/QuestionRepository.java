package com.happypaws.backend.repository;

import com.happypaws.backend.entity.Question;
import com.happypaws.backend.enums.QuestionCategory;
import com.happypaws.backend.enums.QuestionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {
    Page<Question> findByStatusNot(QuestionStatus status, Pageable pageable);
    Page<Question> findByCategoryAndStatusNot(QuestionCategory category, QuestionStatus status, Pageable pageable);
    List<Question> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    /** Questions a clinic can answer: asked to all clinics, or asked to this clinic. */
    @Query("""
           select q from Question q
           where q.status in :statuses
             and (q.targetClinic is null or q.targetClinic.id = :clinicId)
           order by q.createdAt desc
           """)
    List<Question> findInbox(@Param("clinicId") Long clinicId,
                             @Param("statuses") List<QuestionStatus> statuses);

    List<Question> findByStatusOrderByUpdatedAtDesc(QuestionStatus status);
}
