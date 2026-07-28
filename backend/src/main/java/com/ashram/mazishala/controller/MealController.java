package com.ashram.mazishala.controller;

import com.ashram.mazishala.model.*;
import com.ashram.mazishala.repository.*;
import com.ashram.mazishala.security.UserPrincipal;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/meals")
public class MealController {

    private final MealRecordRepository mealRecordRepository;
    private final SchoolRepository schoolRepository;
    private final UserRepository userRepository;

    public MealController(MealRecordRepository mealRecordRepository,
                          SchoolRepository schoolRepository,
                          UserRepository userRepository) {
        this.mealRecordRepository = mealRecordRepository;
        this.schoolRepository = schoolRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<MealRecord>> getMeals(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String schoolId = principal.getSchoolId();

        if (date != null) {
            return ResponseEntity.ok(mealRecordRepository.findAllBySchoolIdAndDate(schoolId, date));
        } else if (startDate != null && endDate != null) {
            return ResponseEntity.ok(mealRecordRepository.findAllBySchoolIdAndDateBetween(schoolId, startDate, endDate));
        } else {
            // Default to today
            return ResponseEntity.ok(mealRecordRepository.findAllBySchoolIdAndDate(schoolId, LocalDate.now()));
        }
    }

    @PostMapping
    public ResponseEntity<?> recordMeal(@RequestBody MealRecord mealRecord) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String role = principal.getAuthorities().iterator().next().getAuthority();
        
        if (!role.equals("ROLE_ADMIN") && !role.equals("ROLE_WARDEN")) {
            return ResponseEntity.status(403).body("Only admin or warden can manage meal menus.");
        }

        School school = schoolRepository.findById(principal.getSchoolId()).orElseThrow();
        User user = userRepository.findById(principal.getId()).orElseThrow();

        if (mealRecord.getDate() == null) {
            mealRecord.setDate(LocalDate.now());
        }

        // Check if duplicate breakfast/lunch/dinner
        Optional<MealRecord> duplicateOpt = mealRecordRepository.findBySchoolIdAndDateAndMealType(
                school.getId(), mealRecord.getDate(), mealRecord.getMealType());
        
        if (duplicateOpt.isPresent()) {
            // Overwrite existing record
            MealRecord existing = duplicateOpt.get();
            existing.setMenu(mealRecord.getMenu());
            existing.setCalories(mealRecord.getCalories());
            existing.setProtein(mealRecord.getProtein());
            existing.setStudentsServed(mealRecord.getStudentsServed());
            existing.setRecordedBy(user);
            return ResponseEntity.ok(mealRecordRepository.save(existing));
        }

        mealRecord.setSchool(school);
        mealRecord.setRecordedBy(user);
        MealRecord saved = mealRecordRepository.save(mealRecord);
        return ResponseEntity.ok(saved);
    }
}
