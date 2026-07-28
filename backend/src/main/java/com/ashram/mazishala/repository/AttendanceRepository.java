package com.ashram.mazishala.repository;

import com.ashram.mazishala.model.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findAllByStudentId(Long studentId);
    Optional<Attendance> findByStudentIdAndDate(Long studentId, LocalDate date);
    List<Attendance> findAllByStudentSchoolIdAndDate(String schoolId, LocalDate date);
    List<Attendance> findAllByStudentMentorIdAndDate(Long mentorId, LocalDate date);
    long countByStudentSchoolIdAndDateAndStatus(String schoolId, LocalDate date, String status);
    List<Attendance> findAllByStudentIdAndStatus(Long studentId, String status);
}
