package com.ashram.mazishala.controller;

import com.ashram.mazishala.model.*;
import com.ashram.mazishala.repository.*;
import com.ashram.mazishala.security.UserPrincipal;
import lombok.Getter;
import lombok.Setter;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryRepository inventoryRepository;
    private final InventoryTransactionRepository inventoryTransactionRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final SchoolRepository schoolRepository;

    public InventoryController(InventoryRepository inventoryRepository,
                               InventoryTransactionRepository inventoryTransactionRepository,
                               StudentRepository studentRepository,
                               UserRepository userRepository,
                               SchoolRepository schoolRepository) {
        this.inventoryRepository = inventoryRepository;
        this.inventoryTransactionRepository = inventoryTransactionRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.schoolRepository = schoolRepository;
    }

    @GetMapping
    public ResponseEntity<List<Inventory>> getInventory() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(inventoryRepository.findAllBySchoolId(principal.getSchoolId()));
    }

    @GetMapping("/low-stock")
    public ResponseEntity<List<Inventory>> getLowStock() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(inventoryRepository.findLowStockItems(principal.getSchoolId()));
    }

    @PostMapping
    public ResponseEntity<?> createInventoryItem(@RequestBody Inventory item) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String role = principal.getAuthorities().iterator().next().getAuthority();

        if (role.equals("ROLE_PARENT") || role.equals("ROLE_TEACHER")) {
            return ResponseEntity.status(403).body("Only admin or warden can manage assets.");
        }

        // Check if duplicate item name
        if (inventoryRepository.findBySchoolIdAndItemName(principal.getSchoolId(), item.getItemName()).isPresent()) {
            return ResponseEntity.badRequest().body("Item with this name already exists. Adjust stock instead.");
        }

        School school = schoolRepository.findById(principal.getSchoolId()).orElseThrow();
        item.setSchool(school);
        if (item.getQuantityTotal() == null) item.setQuantityTotal(0.0);
        if (item.getQuantityAvailable() == null) item.setQuantityAvailable(item.getQuantityTotal());

        Inventory saved = inventoryRepository.save(item);
        return ResponseEntity.ok(saved);
    }

    @Getter
    @Setter
    public static class TransactionRequest {
        private Long inventoryId;
        private String transactionType; // STOCK_IN, ISSUE, RETURN, DISCARD
        private Double quantity;
        private Long studentId; // Optional: who the item was issued to/returned from
        private String remarks;
    }

    @PostMapping("/transaction")
    @Transactional
    public ResponseEntity<?> recordTransaction(@RequestBody TransactionRequest req) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String role = principal.getAuthorities().iterator().next().getAuthority();

        if (role.equals("ROLE_PARENT")) {
            return ResponseEntity.status(403).body("Parents cannot record stock transactions.");
        }

        Optional<Inventory> inventoryOpt = inventoryRepository.findById(req.getInventoryId());
        if (inventoryOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Inventory item = inventoryOpt.get();
        if (!item.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).body("Access Denied.");
        }

        User user = userRepository.findById(principal.getId()).orElseThrow();
        Student student = null;
        if (req.getStudentId() != null) {
            student = studentRepository.findById(req.getStudentId()).orElse(null);
        }

        // Adjust stock counts
        switch (req.getTransactionType().toUpperCase()) {
            case "STOCK_IN" -> {
                item.setQuantityTotal(item.getQuantityTotal() + req.getQuantity());
                item.setQuantityAvailable(item.getQuantityAvailable() + req.getQuantity());
            }
            case "ISSUE" -> {
                if (item.getQuantityAvailable() < req.getQuantity()) {
                    return ResponseEntity.badRequest().body("Insufficient stock available. Only " + item.getQuantityAvailable() + " " + item.getUnit() + " left.");
                }
                item.setQuantityAvailable(item.getQuantityAvailable() - req.getQuantity());
            }
            case "RETURN" -> {
                if (item.getQuantityAvailable() + req.getQuantity() > item.getQuantityTotal()) {
                    return ResponseEntity.badRequest().body("Return quantity exceeds total stock issued/recorded.");
                }
                item.setQuantityAvailable(item.getQuantityAvailable() + req.getQuantity());
            }
            case "DISCARD" -> {
                if (item.getQuantityAvailable() < req.getQuantity()) {
                    return ResponseEntity.badRequest().body("Insufficient available stock to write off.");
                }
                item.setQuantityTotal(item.getQuantityTotal() - req.getQuantity());
                item.setQuantityAvailable(item.getQuantityAvailable() - req.getQuantity());
            }
            default -> {
                return ResponseEntity.badRequest().body("Invalid transaction type.");
            }
        }

        // Save adjusted inventory
        inventoryRepository.save(item);

        // Record log
        InventoryTransaction tx = InventoryTransaction.builder()
                .inventory(item)
                .transactionType(req.getTransactionType().toUpperCase())
                .quantity(req.getQuantity())
                .student(student)
                .user(user)
                .remarks(req.getRemarks())
                .build();
        inventoryTransactionRepository.save(tx);

        return ResponseEntity.ok("Transaction logged successfully. Updated stock: " + item.getQuantityAvailable());
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<InventoryTransaction>> getTransactions() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(inventoryTransactionRepository.findAllByInventorySchoolIdOrderByTransactionDateDesc(principal.getSchoolId()));
    }
}
