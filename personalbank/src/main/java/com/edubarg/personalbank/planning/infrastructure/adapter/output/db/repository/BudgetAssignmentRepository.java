package com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository;

import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.BudgetAssignmentEntity;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BudgetAssignmentRepository extends JpaRepository<BudgetAssignmentEntity, String> {
    void deleteByBudgetId(UUID budgetId);
}
