package com.connectease.service;

import com.connectease.entity.User;
import com.connectease.repository.PostRepository;
import com.connectease.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final NotificationService notificationService;

    public User getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utente non trovato"));
        user.setPostCount((int) postRepository.countByAuthor(user));
        user.setFollowersCount((int) userRepository.countFollowers(id));
        user.setFollowingCount((int) userRepository.countFollowing(id));
        user.setFollowingIds(userRepository.findFollowingIdsByUserId(id));
        return user;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<User> getSuggestedUsers(Long currentUserId) {
        User currentUser = getUserById(currentUserId);
        return userRepository.findAll().stream()
                .filter(user -> !user.getId().equals(currentUserId))
                .filter(user -> !currentUser.getFollowing().contains(user))
                .limit(5)
                .collect(Collectors.toList());
    }

    @Transactional
    public void followUser(Long currentUserId, Long targetUserId) {
        if (currentUserId.equals(targetUserId)) {
            throw new RuntimeException("Non puoi seguire te stesso");
        }
        User currentUser = getUserById(currentUserId);
        User targetUser = getUserById(targetUserId);

        currentUser.getFollowing().add(targetUser);
        userRepository.save(currentUser);

        // Notifica per il follow
        notificationService.createNotification(
                targetUser,
                currentUser,
                currentUser.getFirstName() + " " + currentUser.getLastName() + " ha iniziato a seguirti",
                com.connectease.entity.Notification.NotificationType.FOLLOW,
                currentUser.getId()
        );
    }

    @Transactional
    public void unfollowUser(Long currentUserId, Long targetUserId) {
        User currentUser = getUserById(currentUserId);
        User targetUser = getUserById(targetUserId);

        currentUser.getFollowing().remove(targetUser);
        userRepository.save(currentUser);
    }

    public List<User> searchUsers(String query) {
        return userRepository.searchUsers(query);
    }

    @Transactional
    public User updateUser(Long id, User updatedUser) {
        User user = getUserById(id);
        if (updatedUser.getFirstName() != null) user.setFirstName(updatedUser.getFirstName());
        if (updatedUser.getLastName() != null) user.setLastName(updatedUser.getLastName());
        if (updatedUser.getDepartment() != null) user.setDepartment(updatedUser.getDepartment());
        if (updatedUser.getAvatarUrl() != null) user.setAvatarUrl(updatedUser.getAvatarUrl());
        if (updatedUser.getBio() != null) user.setBio(updatedUser.getBio());
        
        return userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public List<User> getFollowers(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utente non trovato"));
        return List.copyOf(user.getFollowers());
    }

    @Transactional(readOnly = true)
    public List<User> getFollowing(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utente non trovato"));
        return List.copyOf(user.getFollowing());
    }
}
