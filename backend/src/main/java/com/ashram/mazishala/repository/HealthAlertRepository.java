package com.ashram.mazishala.repository;

import com.ashram.mazishala.model.HealthAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface HealthAlertRepository extends JpaRepository<HealthAlert, Long> {
    List<HealthAlert> findAllBySchoolIdAndStatus(String schoolId, String status);
    List<HealthAlert> findAllBySchoolIdOrderByCreatedAtDesc(String schoolId);
    List<HealthAlert> findAllByStudentIdOrderByCreatedAtDesc(Long studentId);
    long countBySchoolIdAndStatus(String schoolId, String status);
}
