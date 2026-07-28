package com.ashram.mazishala.dto;

import com.ashram.mazishala.model.Role;
import lombok.*;

public class AuthDto {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SchoolRegisterRequest {
        private String schoolId;
        private String schoolName;
        private String schoolAddress;
        private String schoolContact;
        
        private String adminUsername;
        private String adminPassword;
        private String adminFullName;
        private String adminEmail;
        private String adminPhone;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UserRegisterRequest {
        private String schoolId;
        private String username;
        private String password;
        private String fullName;
        private String email;
        private String phoneNumber;
        private Role role;
        
        // Only required for Parents (Option A)
        private String studentUniqueId;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginRequest {
        private String username;
        private String password;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AuthResponse {
        private String token;
        private String username;
        private String fullName;
        private String role;
        private String schoolId;
        private String schoolName;
    }
}
