package com.carbazaar.backend.modules.user.dto;

import com.carbazaar.backend.modules.user.model.Role;
import lombok.*;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {
    private String token;
    private UUID userId;
    private String name;
    private String email;
    private Role role;
}
