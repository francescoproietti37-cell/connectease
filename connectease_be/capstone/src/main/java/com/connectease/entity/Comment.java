package com.connectease.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "comments")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Comment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 500)
    private String content;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "post_id", nullable = false)
    private Post post;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User author;

    @Transient
    @com.fasterxml.jackson.annotation.JsonProperty("postId")
    public Long getPostId() {
        return post != null ? post.getId() : null;
    }

    @Transient
    @com.fasterxml.jackson.annotation.JsonProperty("postAuthor")
    public String getPostAuthor() {
        if (post != null && post.getAuthor() != null) {
            return post.getAuthor().getFirstName() + " " + post.getAuthor().getLastName();
        }
        return null;
    }
}
