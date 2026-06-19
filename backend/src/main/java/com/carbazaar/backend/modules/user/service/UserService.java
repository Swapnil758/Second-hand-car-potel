package com.carbazaar.backend.modules.user.service;

import com.carbazaar.backend.config.JwtUtils;
import com.carbazaar.backend.config.KafkaMockService;
import com.carbazaar.backend.modules.user.dto.AuthResponse;
import com.carbazaar.backend.modules.user.dto.LoginRequest;
import com.carbazaar.backend.modules.user.dto.RegisterRequest;
import com.carbazaar.backend.modules.user.dto.UpdateProfileRequest;
import com.carbazaar.backend.modules.user.model.User;
import com.carbazaar.backend.modules.user.model.UserStatus;
import com.carbazaar.backend.modules.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private KafkaMockService kafkaMockService;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already in use");
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .createdDate(LocalDateTime.now())
                .status(UserStatus.ACTIVE)
                .build();

        user = userRepository.save(user);

        // Simulate Kafka event
        String kafkaPayload = String.format("{\"userId\":\"%s\", \"name\":\"%s\", \"email\":\"%s\", \"role\":\"%s\"}",
                user.getId(), user.getName(), user.getEmail(), user.getRole());
        kafkaMockService.send("user-registrations", kafkaPayload);

        String token = jwtUtils.generateToken(user.getEmail(), user.getRole().name());

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        if (user.getStatus() == UserStatus.BLOCKED) {
            throw new IllegalStateException("User account is blocked");
        }

        String token = jwtUtils.generateToken(user.getEmail(), user.getRole().name());

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }

    public User getProfile(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }

    public User updateProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        if (request.getName() != null) user.setName(request.getName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        return userRepository.save(user);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User updateStatus(UUID userId, UserStatus status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        user.setStatus(status);
        
        // Log event
        kafkaMockService.send("user-moderation", String.format("{\"userId\":\"%s\", \"status\":\"%s\"}", userId, status));
        
        return userRepository.save(user);
    }

    public void deleteUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        userRepository.delete(user);
        kafkaMockService.send("user-moderation", String.format("{\"userId\":\"%s\", \"action\":\"DELETED\"}", userId));
    }
}
