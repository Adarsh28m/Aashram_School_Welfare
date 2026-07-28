package com.ashram.mazishala.controller;

import com.ashram.mazishala.model.*;
import com.ashram.mazishala.repository.*;
import com.ashram.mazishala.security.UserPrincipal;
import lombok.Getter;
import lombok.Setter;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    public AttendanceController(AttendanceRepository attendanceRepository,
                                StudentRepository studentRepository,
                                UserRepository userRepository) {
        this.attendanceRepository = attendanceRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
    }

    @Getter
    @Setter
    public static class AttendanceMarkRequest {
        private Long studentId;
        private String status; // PRESENT, ABSENT, LEAVE
        private String remarks;
        private String date; // YYYY-MM-DD
    }

    @PostMapping("/mark")
    public ResponseEntity<?> markAttendance(@RequestBody List<AttendanceMarkRequest> requests) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User user = userRepository.findById(principal.getId()).orElseThrow();
        
        List<Attendance> savedLogs = new ArrayList<>();
        for (AttendanceMarkRequest req : requests) {
            Optional<Student> studentOpt = studentRepository.findById(req.getStudentId());
            if (studentOpt.isEmpty()) {
                continue;
            }
            Student student = studentOpt.get();
            // School boundaries validation
            if (!student.getSchool().getId().equals(principal.getSchoolId())) {
                return ResponseEntity.status(403).body("Access Denied: Student belongs to another school.");
            }

            LocalDate localDate = req.getDate() != null ? LocalDate.parse(req.getDate()) : LocalDate.now();

            // Check if attendance record already exists for this day
            Optional<Attendance> existingOpt = attendanceRepository.findByStudentIdAndDate(student.getId(), localDate);
            
            Attendance attendance;
            if (existingOpt.isPresent()) {
                attendance = existingOpt.get();
                attendance.setStatus(req.getStatus());
                attendance.setRemarks(req.getRemarks());
                attendance.setMarkedBy(user);
            } else {
                attendance = Attendance.builder()
                        .student(student)
                        .date(localDate)
                        .status(req.getStatus())
                        .remarks(req.getRemarks())
                        .markedBy(user)
                        .build();
            }
            savedLogs.add(attendanceRepository.save(attendance));
        }

        return ResponseEntity.ok("Attendance recorded for " + savedLogs.size() + " students.");
    }

    @GetMapping("/school-daily")
    public ResponseEntity<List<Attendance>> getSchoolDailyAttendance(@RequestParam(required = false) String date) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        LocalDate localDate = date != null ? LocalDate.parse(date) : LocalDate.now();
        List<Attendance> logs = attendanceRepository.findAllByStudentSchoolIdAndDate(principal.getSchoolId(), localDate);
        return ResponseEntity.ok(logs);
    }

    @GetMapping("/mentor-daily")
    public ResponseEntity<List<Attendance>> getMentorDailyAttendance(@RequestParam(required = false) String date) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        LocalDate localDate = date != null ? LocalDate.parse(date) : LocalDate.now();
        List<Attendance> logs = attendanceRepository.findAllByStudentMentorIdAndDate(principal.getId(), localDate);
        return ResponseEntity.ok(logs);
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getStudentAttendanceHistory(@PathVariable Long studentId) {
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

        return ResponseEntity.ok(attendanceRepository.findAllByStudentId(studentId));
    }

    @Getter
    public static class RiskReport {
        private final Student student;
        private final long absentCount;
        private final double attendanceRate;
        private final String statusLevel; // STABLE, WARNING, CRITICAL

        public RiskReport(Student student, long absentCount, long totalDays) {
            this.student = student;
            this.absentCount = absentCount;
            if (totalDays == 0) {
                this.attendanceRate = 100.0;
            } else {
                this.attendanceRate = ((double)(totalDays - absentCount) / totalDays) * 100.0;
            }
            if (absentCount >= 5 || this.attendanceRate < 75.0) {
                this.statusLevel = "CRITICAL";
            } else if (absentCount >= 3 || this.attendanceRate < 90.0) {
                this.statusLevel = "WARNING";
            } else {
                this.statusLevel = "STABLE";
            }
        }
    }

    @GetMapping("/risk-reports")
    public ResponseEntity<List<RiskReport>> getAbsenceRiskReports() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<Student> students = studentRepository.findAllBySchoolId(principal.getSchoolId());
        List<RiskReport> reports = new ArrayList<>();

        for (Student s : students) {
            List<Attendance> logs = attendanceRepository.findAllByStudentId(s.getId());
            long totalDays = logs.size();
            long absentCount = logs.stream().filter(l -> l.getStatus().equalsIgnoreCase("ABSENT")).count();
            
            if (absentCount > 0) {
                reports.add(new RiskReport(s, absentCount, totalDays));
            }
        }
        
        // Sort by absentCount descending
        reports.sort((a, b) -> Long.compare(b.getAbsentCount(), a.getAbsentCount()));
        return ResponseEntity.ok(reports);
    }
}
