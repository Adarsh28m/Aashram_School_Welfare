package com.ashram.mazishala.repository;

import com.ashram.mazishala.model.MealRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface MealRecordRepository extends JpaRepository<MealRecord, Long> {
    List<MealRecord> findAllBySchoolIdAndDate(String schoolId, LocalDate date);
    List<MealRecord> findAllBySchoolIdAndDateBetween(String schoolId, LocalDate startDate, LocalDate endDate);
    Optional<MealRecord> findBySchoolIdAndDateAndMealType(String schoolId, LocalDate date, String mealType);
}
