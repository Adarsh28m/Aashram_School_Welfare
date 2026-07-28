package com.ashram.mazishala.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "meal_records", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"school_id", "meal_date", "meal_type"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MealRecord {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "school_id", nullable = false)
    private School school;
    
    @Column(name = "meal_date", nullable = false)
    private LocalDate date;
    
    @Column(name = "meal_type", nullable = false)
    private String mealType; // BREAKFAST, LUNCH, SNACK, DINNER
    
    @Column(nullable = false)
    private String menu;
    
    private Double calories; // in kcal
    private Double protein; // in grams
    
    @Column(name = "students_served")
    private Integer studentsServed;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recorded_by")
    private User recordedBy;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
