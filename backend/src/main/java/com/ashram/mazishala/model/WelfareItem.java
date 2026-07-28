package com.ashram.mazishala.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "welfare_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class WelfareItem {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;
    
    @Column(name = "item_type", nullable = false)
    private String itemType; // UNIFORM, TEXTBOOK, SCHOLARSHIP, BEDDING, etc.
    
    @Column(nullable = false)
    private String status; // PENDING, APPROVED, DISTRIBUTED
    
    @Column(name = "benefit_amount")
    private Double benefitAmount; // If scholarship, amount disbursed
    
    @Column(name = "academic_year", nullable = false)
    private String academicYear; // E.g., "2026-27"
    
    @Column(name = "distribution_date")
    private LocalDate distributionDate;
    
    private String remarks;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "action_by")
    private User actionBy; // Teacher or Admin who verified/distributed
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
