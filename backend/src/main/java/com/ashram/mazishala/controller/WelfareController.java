package com.ashram.mazishala.controller;

import com.ashram.mazishala.model.*;
import com.ashram.mazishala.repository.*;
import com.ashram.mazishala.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/welfare")
public class WelfareController {

    private final WelfareItemRepository welfareItemRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    public WelfareController(WelfareItemRepository welfareItemRepository,
                             StudentRepository studentRepository,
                             UserRepository userRepository) {
        this.welfareItemRepository = welfareItemRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<WelfareItem>> getWelfareItems() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String role = principal.getAuthorities().iterator().next().getAuthority();

        if (role.equals("ROLE_PARENT")) {
            // Get all children welfare items
            List<Student> children = studentRepository.findAllByParentId(principal.getId());
            List<WelfareItem> items = children.stream()
                    .flatMap(c -> welfareItemRepository.findAllByStudentId(c.getId()).stream())
                    .toList();
            return ResponseEntity.ok(items);
        } else if (role.equals("ROLE_TEACHER")) {
            // Get teacher's mentees welfare items
            return ResponseEntity.ok(welfareItemRepository.findAllByStudentMentorId(principal.getId()));
        } else {
            // Admin and Warden see all
            return ResponseEntity.ok(welfareItemRepository.findAllByStudentSchoolId(principal.getSchoolId()));
        }
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getStudentWelfareItems(@PathVariable Long studentId) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        
        if (studentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Student student = studentOpt.get();
        if (!student.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).build();
        }
        
        // Parent check
        String role = principal.getAuthorities().iterator().next().getAuthority();
        if (role.equals("ROLE_PARENT") && (student.getParent() == null || !student.getParent().getId().equals(principal.getId()))) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.ok(welfareItemRepository.findAllByStudentId(studentId));
    }

    @PostMapping
    public ResponseEntity<?> createWelfareItem(@RequestBody WelfareItem item) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String role = principal.getAuthorities().iterator().next().getAuthority();
        
        if (role.equals("ROLE_PARENT")) {
            return ResponseEntity.status(403).body("Parents cannot create distribution records.");
        }

        Optional<Student> studentOpt = studentRepository.findById(item.getStudent().getId());
        if (studentOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Student not found.");
        }
        
        Student student = studentOpt.get();
        if (!student.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).body("Access Denied.");
        }

        User user = userRepository.findById(principal.getId()).orElseThrow();
        
        item.setStudent(student);
        item.setActionBy(user);
        if (item.getStatus() == null) {
            item.setStatus("PENDING");
        }

        WelfareItem saved = welfareItemRepository.save(item);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateWelfareStatus(@PathVariable Long id, 
                                                 @RequestParam String status,
                                                 @RequestParam(required = false) String remarks) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Optional<WelfareItem> itemOpt = welfareItemRepository.findById(id);
        
        if (itemOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        WelfareItem item = itemOpt.get();
        if (!item.getStudent().getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).build();
        }

        String role = principal.getAuthorities().iterator().next().getAuthority();
        if (role.equals("ROLE_PARENT")) {
            return ResponseEntity.status(403).body("Access Denied.");
        }

        User user = userRepository.findById(principal.getId()).orElseThrow();
        
        item.setStatus(status);
        item.setActionBy(user);
        if (remarks != null) {
            item.setRemarks(remarks);
        }
        
        if (status.equalsIgnoreCase("DISTRIBUTED")) {
            item.setDistributionDate(LocalDate.now());
        }

        WelfareItem updated = welfareItemRepository.save(item);
        return ResponseEntity.ok(updated);
    }
}
