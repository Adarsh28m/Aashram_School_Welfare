package com.ashram.mazishala.controller;

import com.ashram.mazishala.model.*;
import com.ashram.mazishala.repository.*;
import com.ashram.mazishala.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final HealthRecordRepository healthRecordRepository;
    private final HealthAlertRepository healthAlertRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final SchoolRepository schoolRepository;

    public HealthController(HealthRecordRepository healthRecordRepository,
                            HealthAlertRepository healthAlertRepository,
                            StudentRepository studentRepository,
                            UserRepository userRepository,
                            SchoolRepository schoolRepository) {
        this.healthRecordRepository = healthRecordRepository;
        this.healthAlertRepository = healthAlertRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.schoolRepository = schoolRepository;
    }

    @PostMapping("/records")
    public ResponseEntity<?> addHealthRecord(@RequestBody HealthRecord record) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Optional<Student> studentOpt = studentRepository.findById(record.getStudent().getId());
        
        if (studentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Student student = studentOpt.get();
        if (!student.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).body("Access Denied.");
        }

        User user = userRepository.findById(principal.getId()).orElseThrow();
        record.setStudent(student);
        record.setRecordedBy(user);
        if (record.getCheckupDate() == null) {
            record.setCheckupDate(LocalDate.now());
        }

        HealthRecord saved = healthRecordRepository.save(record);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/records/{studentId}")
    public ResponseEntity<?> getStudentHealthRecords(@PathVariable Long studentId) {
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

        List<HealthRecord> records = healthRecordRepository.findAllByStudentIdOrderByCheckupDateDesc(studentId);
        return ResponseEntity.ok(records);
    }

    @GetMapping("/records/latest/{studentId}")
    public ResponseEntity<?> getLatestStudentHealthRecord(@PathVariable Long studentId) {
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

        Optional<HealthRecord> record = healthRecordRepository.findFirstByStudentIdOrderByCheckupDateDesc(studentId);
        if (record.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(record.get());
    }

    @GetMapping("/alerts")
    public ResponseEntity<List<HealthAlert>> getSchoolHealthAlerts() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        // Return active open alerts first, sorted chronologically
        List<HealthAlert> alerts = healthAlertRepository.findAllBySchoolIdOrderByCreatedAtDesc(principal.getSchoolId());
        return ResponseEntity.ok(alerts);
    }
    
    @GetMapping("/alerts/student/{studentId}")
    public ResponseEntity<?> getStudentHealthAlerts(@PathVariable Long studentId) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Student student = studentOpt.get();
        if (!student.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).build();
        }
        
        List<HealthAlert> alerts = healthAlertRepository.findAllByStudentIdOrderByCreatedAtDesc(studentId);
        return ResponseEntity.ok(alerts);
    }

    @PostMapping("/alerts")
    public ResponseEntity<?> raiseHealthAlert(@RequestBody HealthAlert alert) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Optional<Student> studentOpt = studentRepository.findById(alert.getStudent().getId());
        
        if (studentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Student student = studentOpt.get();
        if (!student.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).body("Access Denied.");
        }

        School school = schoolRepository.findById(principal.getSchoolId()).orElseThrow();
        
        alert.setStudent(student);
        alert.setSchool(school);
        alert.setStatus("OPEN");
        
        HealthAlert saved = healthAlertRepository.save(alert);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/alerts/{id}/resolve")
    public ResponseEntity<?> resolveHealthAlert(@PathVariable Long id, @RequestParam String actionTaken) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Optional<HealthAlert> alertOpt = healthAlertRepository.findById(id);
        
        if (alertOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        HealthAlert alert = alertOpt.get();
        if (!alert.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).build();
        }

        User user = userRepository.findById(principal.getId()).orElseThrow();
        
        alert.setStatus("RESOLVED");
        alert.setActionTaken(actionTaken);
        alert.setResolvedAt(LocalDateTime.now());
        alert.setResolvedBy(user);
        
        HealthAlert updated = healthAlertRepository.save(alert);
        return ResponseEntity.ok(updated);
    }
}
