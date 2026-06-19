package com.carbazaar.backend.modules.user.controller;

import com.carbazaar.backend.modules.user.dto.AuthResponse;
import com.carbazaar.backend.modules.user.dto.LoginRequest;
import com.carbazaar.backend.modules.user.dto.RegisterRequest;
import com.carbazaar.backend.modules.user.dto.UpdateProfileRequest;
import com.carbazaar.backend.modules.user.model.User;
import com.carbazaar.backend.modules.user.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping({"/auth/register", "/users/register"})
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(userService.register(request));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(userService.login(request));
    }

    @GetMapping("/users/profile")
    public ResponseEntity<User> getProfile(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(userService.getProfile(principal.getName()));
    }

    @PutMapping("/users/update")
    public ResponseEntity<User> updateProfile(Principal principal, @RequestBody UpdateProfileRequest request) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(userService.updateProfile(principal.getName(), request));
    }
}
