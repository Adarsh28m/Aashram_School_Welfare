package com.ashram.mazishala.repository;

import com.ashram.mazishala.model.InventoryTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface InventoryTransactionRepository extends JpaRepository<InventoryTransaction, Long> {
    List<InventoryTransaction> findAllByInventorySchoolIdOrderByTransactionDateDesc(String schoolId);
    List<InventoryTransaction> findAllByInventoryIdOrderByTransactionDateDesc(Long inventoryId);
    List<InventoryTransaction> findAllByStudentIdOrderByTransactionDateDesc(Long studentId);
}
