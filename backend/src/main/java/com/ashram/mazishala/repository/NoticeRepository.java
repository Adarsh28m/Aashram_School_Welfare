package com.ashram.mazishala.repository;

import com.ashram.mazishala.model.Notice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, Long> {
    List<Notice> findAllBySchoolIdOrderByCreatedAtDesc(String schoolId);
    List<Notice> findAllBySchoolIdAndAudienceInOrderByCreatedAtDesc(String schoolId, List<String> audiences);
    List<Notice> findAllBySchoolIdAndEmergencyTrueOrderByCreatedAtDesc(String schoolId);
}
