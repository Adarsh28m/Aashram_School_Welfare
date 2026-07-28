package com.ashram.mazishala.controller;

import com.ashram.mazishala.model.User;
import com.ashram.mazishala.repository.UserRepository;
import com.ashram.mazishala.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;

    public AdminController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/pending-users")
    public ResponseEntity<List<User>> getPendingUsers() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<User> pending = userRepository.findAllBySchoolIdAndApprovedFalse(principal.getSchoolId());
        return ResponseEntity.ok(pending);
    }

    @PutMapping("/approve-user/{id}")
    public ResponseEntity<?> approveUser(@PathVariable Long id) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Optional<User> userOpt = userRepository.findById(id);
        
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        User user = userOpt.get();
        // Security check: ensure user is in the admin's school
        if (!user.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).body("Access Denied: User belongs to a different school.");
        }
        
        user.setApproved(true);
        userRepository.save(user);
        return ResponseEntity.ok("User approved successfully.");
    }
    
    @PutMapping("/reject-user/{id}")
    public ResponseEntity<?> rejectUser(@PathVariable Long id) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Optional<User> userOpt = userRepository.findById(id);
        
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        User user = userOpt.get();
        if (!user.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).body("Access Denied.");
        }
        
        userRepository.delete(user);
        return ResponseEntity.ok("User registration rejected and removed.");
    }

    @GetMapping("/staff")
    public ResponseEntity<List<User>> getSchoolStaff() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<User> staff = userRepository.findAllBySchoolId(principal.getSchoolId()).stream()
                .filter(u -> u.isApproved() && !u.getRole().name().equals("PARENT"))
                .toList();
        return ResponseEntity.ok(staff);
    }
}
