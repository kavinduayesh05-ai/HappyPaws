package com.happypaws.backend.repository;

import com.happypaws.backend.entity.Reply;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReplyRepository extends JpaRepository<Reply, Long> {
    List<Reply> findByAnswerIdOrderByCreatedAtAsc(Long answerId);
}
