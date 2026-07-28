package com.ashram.mazishala.repository;

import com.ashram.mazishala.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findBySchoolIdAndUsername(String schoolId, String username);
    List<User> findAllBySchoolIdAndApprovedFalse(String schoolId);
    List<User> findAllBySchoolId(String schoolId);
    boolean existsBySchoolIdAndUsername(String schoolId, String username);
}
