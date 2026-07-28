package com.ashram.mazishala.controller;

import com.ashram.mazishala.repository.*;
import com.ashram.mazishala.security.UserPrincipal;
import lombok.Builder;
import lombok.Getter;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final StudentRepository studentRepository;
    private final HealthAlertRepository healthAlertRepository;
    private final UserRepository userRepository;
    private final InventoryRepository inventoryRepository;
    private final LeaveRepository leaveRepository;

    public DashboardController(StudentRepository studentRepository,
                               HealthAlertRepository healthAlertRepository,
                               UserRepository userRepository,
                               InventoryRepository inventoryRepository,
                               LeaveRepository leaveRepository) {
        this.studentRepository = studentRepository;
        this.healthAlertRepository = healthAlertRepository;
        this.userRepository = userRepository;
        this.inventoryRepository = inventoryRepository;
        this.leaveRepository = leaveRepository;
    }

    @Getter
    @Builder
    public static class DashboardMetrics {
        private long totalStudents;
        private long activeHealthAlerts;
        private long pendingStaffApprovals;
        private long lowStockItemsCount;
        private long pendingLeavesCount;
        private long housedStudentsCount;
    }

    @GetMapping("/metrics")
    public ResponseEntity<DashboardMetrics> getMetrics() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String schoolId = principal.getSchoolId();

        long totalStudents = studentRepository.countBySchoolId(schoolId);
        long activeHealthAlerts = healthAlertRepository.countBySchoolIdAndStatus(schoolId, "OPEN");
        long pendingStaffApprovals = userRepository.findAllBySchoolIdAndApprovedFalse(schoolId).size();
        long lowStockItems = inventoryRepository.findLowStockItems(schoolId).size();
        long pendingLeaves = leaveRepository.countByStudentSchoolIdAndStatus(schoolId, "PENDING");
        long housedStudents = studentRepository.findAllBySchoolIdAndRoomNumberIsNotNull(schoolId).size();

        return ResponseEntity.ok(DashboardMetrics.builder()
                .totalStudents(totalStudents)
                .activeHealthAlerts(activeHealthAlerts)
                .pendingStaffApprovals(pendingStaffApprovals)
                .lowStockItemsCount(lowStockItems)
                .pendingLeavesCount(pendingLeaves)
                .housedStudentsCount(housedStudents)
                .build());
    }
}
