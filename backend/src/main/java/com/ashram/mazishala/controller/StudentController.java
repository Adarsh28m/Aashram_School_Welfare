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
@RequestMapping("/api/students")
public class StudentController {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final SchoolRepository schoolRepository;

    public StudentController(StudentRepository studentRepository, 
                             UserRepository userRepository, 
                             SchoolRepository schoolRepository) {
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.schoolRepository = schoolRepository;
    }

    @GetMapping
    public ResponseEntity<List<Student>> getStudents() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String schoolId = principal.getSchoolId();
        String role = principal.getAuthorities().iterator().next().getAuthority();

        if (role.equals("ROLE_PARENT")) {
            // Parents only see their children
            return ResponseEntity.ok(studentRepository.findAllByParentId(principal.getId()));
        } else if (role.equals("ROLE_TEACHER")) {
            // Teachers can see their assigned mentees
            return ResponseEntity.ok(studentRepository.findAllByMentorId(principal.getId()));
        } else {
            // Admin and Warden can see all students in the school
            return ResponseEntity.ok(studentRepository.findAllBySchoolId(schoolId));
        }
    }
    
    @GetMapping("/all")
    public ResponseEntity<List<Student>> getAllSchoolStudents() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        // Allow teachers, wardens, admins to list all students for attendance, etc.
        String role = principal.getAuthorities().iterator().next().getAuthority();
        if (role.equals("ROLE_PARENT")) {
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.ok(studentRepository.findAllBySchoolId(principal.getSchoolId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(@PathVariable Long id) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Optional<Student> studentOpt = studentRepository.findById(id);
        
        if (studentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Student student = studentOpt.get();
        // Ensure data is restricted within the same school
        if (!student.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).build();
        }
        
        // Parent check
        String role = principal.getAuthorities().iterator().next().getAuthority();
        if (role.equals("ROLE_PARENT") && (student.getParent() == null || !student.getParent().getId().equals(principal.getId()))) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.ok(student);
    }

    @PostMapping
    public ResponseEntity<?> createStudent(@RequestBody Student student) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        // Only Admin or Warden can add students
        String role = principal.getAuthorities().iterator().next().getAuthority();
        if (role.equals("ROLE_TEACHER") || role.equals("ROLE_PARENT")) {
            return ResponseEntity.status(403).body("Unauthorized to create student records.");
        }

        // Validate unique student ID in this school
        if (studentRepository.findBySchoolIdAndStudentUniqueId(principal.getSchoolId(), student.getStudentUniqueId()).isPresent()) {
            return ResponseEntity.badRequest().body("Student with ID " + student.getStudentUniqueId() + " already exists in this school.");
        }

        School school = schoolRepository.findById(principal.getSchoolId()).orElseThrow();
        student.setSchool(school);
        Student saved = studentRepository.save(student);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateStudent(@PathVariable Long id, @RequestBody Student studentDetails) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Optional<Student> studentOpt = studentRepository.findById(id);
        
        if (studentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Student student = studentOpt.get();
        if (!student.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).build();
        }

        String role = principal.getAuthorities().iterator().next().getAuthority();
        if (role.equals("ROLE_TEACHER") || role.equals("ROLE_PARENT")) {
            return ResponseEntity.status(403).body("Unauthorized to modify student records.");
        }

        student.setFirstName(studentDetails.getFirstName());
        student.setLastName(studentDetails.getLastName());
        student.setDateOfBirth(studentDetails.getDateOfBirth());
        student.setGender(studentDetails.getGender());
        student.setGradeLevel(studentDetails.getGradeLevel());
        student.setBloodGroup(studentDetails.getBloodGroup());
        student.setGuardianName(studentDetails.getGuardianName());
        student.setGuardianPhone(studentDetails.getGuardianPhone());
        student.setGuardianRelation(studentDetails.getGuardianRelation());
        
        if (studentDetails.getHostelBuilding() != null) {
            student.setHostelBuilding(studentDetails.getHostelBuilding());
        }
        if (studentDetails.getRoomNumber() != null) {
            student.setRoomNumber(studentDetails.getRoomNumber());
        }

        Student updated = studentRepository.save(student);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteStudent(@PathVariable Long id) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Optional<Student> studentOpt = studentRepository.findById(id);
        
        if (studentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Student student = studentOpt.get();
        if (!student.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).build();
        }

        String role = principal.getAuthorities().iterator().next().getAuthority();
        if (!role.equals("ROLE_ADMIN")) {
            return ResponseEntity.status(403).body("Only admin can delete students.");
        }

        studentRepository.delete(student);
        return ResponseEntity.ok("Student deleted successfully.");
    }

    @PutMapping("/{id}/assign-mentor")
    public ResponseEntity<?> assignMentor(@PathVariable Long id, @RequestParam Long mentorId) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String role = principal.getAuthorities().iterator().next().getAuthority();
        if (!role.equals("ROLE_ADMIN")) {
            return ResponseEntity.status(403).body("Only admin can assign mentors.");
        }

        Student student = studentRepository.findById(id).orElseThrow();
        User mentor = userRepository.findById(mentorId).orElseThrow();

        if (!student.getSchool().getId().equals(principal.getSchoolId()) || 
            !mentor.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).body("Mismatch in school boundaries.");
        }

        if (mentor.getRole() != Role.TEACHER) {
            return ResponseEntity.badRequest().body("Mentor must be a Teacher.");
        }

        student.setMentor(mentor);
        studentRepository.save(student);
        return ResponseEntity.ok("Mentor assigned successfully.");
    }

    @PutMapping("/{id}/allocate-room")
    public ResponseEntity<?> allocateRoom(@PathVariable Long id, 
                                          @RequestParam String building, 
                                          @RequestParam String roomNumber) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String role = principal.getAuthorities().iterator().next().getAuthority();
        if (!role.equals("ROLE_ADMIN") && !role.equals("ROLE_WARDEN")) {
            return ResponseEntity.status(403).body("Only admin or warden can allocate hostel rooms.");
        }

        Student student = studentRepository.findById(id).orElseThrow();
        if (!student.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).build();
        }

        student.setHostelBuilding(building);
        student.setRoomNumber(roomNumber);
        studentRepository.save(student);
        return ResponseEntity.ok("Hostel room allocated successfully.");
    }
}
