package com.ashram.mazishala.controller;

import com.ashram.mazishala.dto.AuthDto.*;
import com.ashram.mazishala.model.*;
import com.ashram.mazishala.repository.*;
import com.ashram.mazishala.security.JwtTokenProvider;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final SchoolRepository schoolRepository;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthController(SchoolRepository schoolRepository,
                          UserRepository userRepository,
                          StudentRepository studentRepository,
                          PasswordEncoder passwordEncoder,
                          JwtTokenProvider tokenProvider) {
        this.schoolRepository = schoolRepository;
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @PostMapping("/register/school")
    public ResponseEntity<?> registerSchool(@RequestBody SchoolRegisterRequest request) {
        // Check if school already exists
        if (schoolRepository.existsById(request.getSchoolId())) {
            return ResponseEntity.badRequest().body("School with this ID is already registered.");
        }
        // Check if admin username is taken
        if (userRepository.findByUsername(request.getAdminUsername()).isPresent()) {
            return ResponseEntity.badRequest().body("Username '" + request.getAdminUsername() + "' is already taken.");
        }

        // 1. Create and save school
        School school = School.builder()
                .id(request.getSchoolId())
                .name(request.getSchoolName())
                .address(request.getSchoolAddress())
                .contactNumber(request.getSchoolContact())
                .build();
        school = schoolRepository.save(school);

        // 2. Create and save Principal Admin user
        User admin = User.builder()
                .school(school)
                .username(request.getAdminUsername())
                .password(passwordEncoder.encode(request.getAdminPassword()))
                .fullName(request.getAdminFullName())
                .email(request.getAdminEmail())
                .phoneNumber(request.getAdminPhone())
                .role(Role.ADMIN)
                .approved(true) // Principal is auto-approved
                .build();
        userRepository.save(admin);

        return ResponseEntity.status(HttpStatus.CREATED).body("School and Principal account registered successfully.");
    }

    @PostMapping("/register/user")
    public ResponseEntity<?> registerUser(@RequestBody UserRegisterRequest request) {
        // Check if school exists
        Optional<School> schoolOpt = schoolRepository.findById(request.getSchoolId());
        if (schoolOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("School ID not registered yet. Please check with your Principal.");
        }

        // Check if username is taken
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body("Username '" + request.getUsername() + "' is already taken.");
        }

        School school = schoolOpt.get();
        boolean isApproved = false;

        // Special check for Parent registration (Option A)
        Student linkedStudent = null;
        if (request.getRole() == Role.PARENT) {
            if (request.getStudentUniqueId() == null || request.getStudentUniqueId().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Student ID is required for parent registration.");
            }
            Optional<Student> studentOpt = studentRepository.findBySchoolIdAndStudentUniqueId(request.getSchoolId(), request.getStudentUniqueId());
            if (studentOpt.isEmpty()) {
                return ResponseEntity.badRequest().body("Student with ID '" + request.getStudentUniqueId() + "' not found in this school.");
            }
            linkedStudent = studentOpt.get();
            isApproved = true; // Parents are approved on successful student linkage
        } else if (request.getRole() == Role.ADMIN) {
            return ResponseEntity.badRequest().body("Additional admin accounts cannot be registered here.");
        }

        // Create user
        User user = User.builder()
                .school(school)
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .email(request.getEmail())
                .phoneNumber(request.getPhoneNumber())
                .role(request.getRole())
                .approved(isApproved) // False for Teacher/Warden, True for Parent
                .build();
        User savedUser = userRepository.save(user);

        // Link student if parent role
        if (request.getRole() == Role.PARENT && linkedStudent != null) {
            linkedStudent.setParent(savedUser);
            studentRepository.save(linkedStudent);
        }

        String successMessage = isApproved 
                ? "Registration successful! You can now log in." 
                : "Registration submitted successfully. Please contact your Principal for account approval.";
                
        return ResponseEntity.status(HttpStatus.CREATED).body(successMessage);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        Optional<User> userOpt = userRepository.findByUsername(request.getUsername());
        
        if (userOpt.isEmpty() || !passwordEncoder.matches(request.getPassword(), userOpt.get().getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid username or password.");
        }

        User user = userOpt.get();
        
        if (!user.isApproved()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Your account is pending approval by the Principal.");
        }

        // Generate JWT
        String token = tokenProvider.generateToken(user);

        return ResponseEntity.ok(AuthResponse.builder()
                .token(token)
                .username(user.getUsername())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .schoolId(user.getSchool().getId())
                .schoolName(user.getSchool().getName())
                .build());
    }
}
