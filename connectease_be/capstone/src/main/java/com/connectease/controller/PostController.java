package com.connectease.controller;

import com.connectease.entity.Post;
import com.connectease.entity.User;
import com.connectease.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @GetMapping
    public ResponseEntity<List<Post>> getAllPosts() {
        return ResponseEntity.ok(postService.getAllPosts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Post> getPostById(@PathVariable Long id) {
        return ResponseEntity.ok(postService.getPostById(id));
    }

    @PostMapping
    public ResponseEntity<Post> createPost(
            @RequestBody PostRequest request,
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(postService.createPost(request.getContent(), request.getImageUrl(), user));
    }

    @PostMapping("/{id}/like")
    public ResponseEntity<Void> likePost(
            @PathVariable Long id,
            @AuthenticationPrincipal User user
    ) {
        postService.likePost(id, user);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePost(
            @PathVariable Long id,
            @AuthenticationPrincipal User user
    ) {
        postService.deletePost(id, user);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<Void> addComment(
            @PathVariable Long id,
            @RequestBody CommentRequest request,
            @AuthenticationPrincipal User user
    ) {
        postService.addComment(id, request.getContent(), user);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/search")
    public ResponseEntity<List<Post>> searchPosts(@RequestParam String q) {
        return ResponseEntity.ok(postService.searchPosts(q));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Post>> getPostsByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(postService.getPostsByUser(userId));
    }

    @GetMapping("/user/{userId}/comments")
    public ResponseEntity<List<com.connectease.entity.Comment>> getCommentsByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(postService.getCommentsByUser(userId));
    }

    @lombok.Data
    public static class PostRequest {
        private String content;
        private String imageUrl;
    }

    @lombok.Data
    public static class CommentRequest {
        private String content;
    }
}
