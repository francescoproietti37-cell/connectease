package com.connectease.service;

import com.connectease.entity.Notification;
import com.connectease.entity.Post;
import com.connectease.entity.User;
import com.connectease.repository.CommentRepository;
import com.connectease.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final NotificationService notificationService;
    private final TrendService trendService;

    public List<Post> getAllPosts() {
        return postRepository.findAllByOrderByCreatedAtDesc();
    }

    public Post createPost(String content, String imageUrl, User author) {
        Post post = Post.builder()
                .content(content)
                .imageUrl(imageUrl)
                .author(author)
                .build();
        
        trendService.updateTrendsFromContent(content);
        return postRepository.save(post);
    }

    public void likePost(Long postId, User user) {
        Post post = postRepository.findById(postId).orElseThrow();
        if (post.getLikes().contains(user)) {
            post.getLikes().remove(user);
        } else {
            post.getLikes().add(user);
            // Notifica per il like
            notificationService.createNotification(
                    post.getAuthor(),
                    user,
                    user.getFirstName() + " " + user.getLastName() + " ha messo like al tuo post",
                    Notification.NotificationType.LIKE,
                    postId
            );
        }
        postRepository.save(post);
    }

    public void deletePost(Long postId, User user) {
        Post post = postRepository.findById(postId).orElseThrow();
        if (post.getAuthor().getId().equals(user.getId())) {
            postRepository.delete(post);
        } else {
            throw new RuntimeException("Not authorized to delete this post");
        }
    }

    public void addComment(Long postId, String content, User author) {
        Post post = postRepository.findById(postId).orElseThrow();
        com.connectease.entity.Comment comment = com.connectease.entity.Comment.builder()
                .content(content)
                .post(post)
                .author(author)
                .build();
        commentRepository.save(comment);
        trendService.updateTrendsFromContent(content);

        // Notifica per il commento
        notificationService.createNotification(
                post.getAuthor(),
                author,
                author.getFirstName() + " " + author.getLastName() + " ha commentato il tuo post",
                Notification.NotificationType.COMMENT,
                postId
        );
    }

    public List<Post> searchPosts(String query) {
        return postRepository.searchPosts(query);
    }

    public List<Post> getPostsByUser(Long userId) {
        return postRepository.findAllByAuthorIdOrderByCreatedAtDesc(userId);
    }

    public List<com.connectease.entity.Comment> getCommentsByUser(Long userId) {
        return commentRepository.findAllByAuthorIdOrderByCreatedAtDesc(userId);
    }

    public Post getPostById(Long id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Post non trovato"));
    }
}
