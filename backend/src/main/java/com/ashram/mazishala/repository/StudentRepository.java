package com.ashram.mazishala.repository;

import com.ashram.mazishala.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    List<Student> findAllBySchoolId(String schoolId);
    Optional<Student> findBySchoolIdAndStudentUniqueId(String schoolId, String studentUniqueId);
    Optional<Student> findByStudentUniqueId(String studentUniqueId);
    List<Student> findAllByMentorId(Long mentorId);
    List<Student> findAllByParentId(Long parentId);
    long countBySchoolId(String schoolId);
    List<Student> findAllBySchoolIdAndRoomNumberIsNotNull(String schoolId);
}
