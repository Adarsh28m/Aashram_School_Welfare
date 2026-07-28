package com.ashram.mazishala.repository;

import com.ashram.mazishala.model.WelfareItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WelfareItemRepository extends JpaRepository<WelfareItem, Long> {
    List<WelfareItem> findAllByStudentId(Long studentId);
    List<WelfareItem> findAllByStudentSchoolId(String schoolId);
    List<WelfareItem> findAllByStudentMentorId(Long mentorId);
    long countByStudentSchoolIdAndItemTypeAndStatus(String schoolId, String itemType, String status);
}
