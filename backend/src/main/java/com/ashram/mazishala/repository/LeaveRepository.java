package com.ashram.mazishala.repository;

import com.ashram.mazishala.model.Leave;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface LeaveRepository extends JpaRepository<Leave, Long> {
    List<Leave> findAllByStudentSchoolIdOrderByCreatedAtDesc(String schoolId);
    List<Leave> findAllByStudentIdOrderByCreatedAtDesc(Long studentId);
    List<Leave> findAllByStudentMentorIdOrderByCreatedAtDesc(Long mentorId);
    long countByStudentSchoolIdAndStatus(String schoolId, String status);
}
