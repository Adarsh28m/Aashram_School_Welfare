package com.ashram.mazishala.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "inventory", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"school_id", "item_name"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Inventory {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "school_id", nullable = false)
    private School school;
    
    @Column(name = "item_name", nullable = false)
    private String itemName;
    
    @Column(nullable = false)
    private String category; // BOOKS, UNIFORMS, BEDS, SPORTS, LAB, FOOD_GRAINS, OTHER
    
    @Column(name = "quantity_total", nullable = false)
    private Double quantityTotal;
    
    @Column(name = "quantity_available", nullable = false)
    private Double quantityAvailable;
    
    @Column(nullable = false)
    private String unit; // pcs, kg, liters, etc.
    
    @Column(name = "low_stock_threshold")
    private Double lowStockThreshold;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (quantityTotal == null) quantityTotal = 0.0;
        if (quantityAvailable == null) quantityAvailable = 0.0;
    }
}
