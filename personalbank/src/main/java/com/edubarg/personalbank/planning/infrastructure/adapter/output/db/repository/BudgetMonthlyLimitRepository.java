package com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository;

import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.BudgetMonthlyLimitEntity;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.BudgetMonthlyLimitId;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BudgetMonthlyLimitRepository
        extends JpaRepository<BudgetMonthlyLimitEntity, BudgetMonthlyLimitId> {
    List<BudgetMonthlyLimitEntity> findAllByOrderByYearMonthAsc();
    List<BudgetMonthlyLimitEntity> findByBudgetIdOrderByYearMonthAsc(UUID budgetId);
    void deleteByBudgetId(UUID budgetId);
}
