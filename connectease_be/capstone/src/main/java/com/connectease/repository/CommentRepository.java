package com.connectease.repository;

import com.connectease.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    java.util.List<Comment> findAllByAuthorIdOrderByCreatedAtDesc(Long authorId);
}
