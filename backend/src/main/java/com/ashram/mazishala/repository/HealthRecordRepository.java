package com.ashram.mazishala.repository;

import com.ashram.mazishala.model.HealthRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface HealthRecordRepository extends JpaRepository<HealthRecord, Long> {
    List<HealthRecord> findAllByStudentIdOrderByCheckupDateDesc(Long studentId);
    Optional<HealthRecord> findFirstByStudentIdOrderByCheckupDateDesc(Long studentId);
    List<HealthRecord> findAllByStudentSchoolIdOrderByCheckupDateDesc(String schoolId);
}
