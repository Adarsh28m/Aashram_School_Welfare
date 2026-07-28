package com.ashram.mazishala.controller;

import com.ashram.mazishala.model.*;
import com.ashram.mazishala.repository.*;
import com.ashram.mazishala.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/leaves")
public class LeaveController {

    private final LeaveRepository leaveRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    public LeaveController(LeaveRepository leaveRepository,
                           StudentRepository studentRepository,
                           UserRepository userRepository) {
        this.leaveRepository = leaveRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<Leave>> getLeaves() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String role = principal.getAuthorities().iterator().next().getAuthority();

        if (role.equals("ROLE_PARENT")) {
            // Get leaves of children
            List<Student> children = studentRepository.findAllByParentId(principal.getId());
            List<Leave> leaves = children.stream()
                    .flatMap(c -> leaveRepository.findAllByStudentIdOrderByCreatedAtDesc(c.getId()).stream())
                    .toList();
            return ResponseEntity.ok(leaves);
        } else if (role.equals("ROLE_TEACHER")) {
            return ResponseEntity.ok(leaveRepository.findAllByStudentMentorIdOrderByCreatedAtDesc(principal.getId()));
        } else {
            // Admin/Warden see all
            return ResponseEntity.ok(leaveRepository.findAllByStudentSchoolIdOrderByCreatedAtDesc(principal.getSchoolId()));
        }
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getStudentLeaves(@PathVariable Long studentId) {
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

        return ResponseEntity.ok(leaveRepository.findAllByStudentIdOrderByCreatedAtDesc(studentId));
    }

    @PostMapping
    public ResponseEntity<?> createLeaveRequest(@RequestBody Leave leave) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Optional<Student> studentOpt = studentRepository.findById(leave.getStudent().getId());

        if (studentOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Student not found.");
        }

        Student student = studentOpt.get();
        if (!student.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).body("Access Denied.");
        }

        String role = principal.getAuthorities().iterator().next().getAuthority();
        // Parents and mentors can request leaves. Wardens can write them too.
        leave.setStudent(student);
        leave.setStatus("PENDING");

        Leave saved = leaveRepository.save(leave);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateLeaveStatus(@PathVariable Long id,
                                               @RequestParam String status) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String role = principal.getAuthorities().iterator().next().getAuthority();

        if (!role.equals("ROLE_ADMIN") && !role.equals("ROLE_WARDEN")) {
            return ResponseEntity.status(403).body("Only admin or warden can approve/reject leaves.");
        }

        Optional<Leave> leaveOpt = leaveRepository.findById(id);
        if (leaveOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Leave leave = leaveOpt.get();
        if (!leave.getStudent().getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).build();
        }

        User warden = userRepository.findById(principal.getId()).orElseThrow();
        leave.setStatus(status);
        leave.setApprovedBy(warden);

        Leave updated = leaveRepository.save(leave);
        return ResponseEntity.ok(updated);
    }
}
