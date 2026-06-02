package com.connectease.repository;

import com.connectease.entity.Post;
import com.connectease.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {
    List<Post> findAllByOrderByCreatedAtDesc();
    long countByAuthor(User author);
    List<Post> findAllByAuthorIdOrderByCreatedAtDesc(Long authorId);
    
    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT p FROM Post p " +
           "LEFT JOIN p.comments c " +
           "WHERE LOWER(p.content) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(c.content) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.author.firstName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.author.lastName) LIKE LOWER(CONCAT('%', :query, '%'))")
    java.util.List<Post> searchPosts(@org.springframework.data.repository.query.Param("query") String query);
}
