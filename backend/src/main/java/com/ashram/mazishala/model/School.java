package com.ashram.mazishala.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "schools")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class School {
    
    @Id
    @Column(name = "school_id", nullable = false, unique = true)
    private String id; // E.g., UDISE code or unique alphanumeric ID
    
    @Column(nullable = false)
    private String name;
    
    private String address;
    
    @Column(name = "contact_number")
    private String contactNumber;
    
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
