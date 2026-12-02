package com.happypaws.backend.repository;

import com.happypaws.backend.entity.Answer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AnswerRepository extends JpaRepository<Answer, Long> {
    List<Answer> findByQuestionIdAndHiddenFalseOrderByHelpfulCountDesc(Long questionId);
    long countByQuestionId(Long questionId);
}
