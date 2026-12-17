package com.edubarg.personalbank.planning.application.port.output;

import com.edubarg.personalbank.planning.domain.model.Budget;
import com.edubarg.personalbank.planning.domain.model.BudgetMonthlyOverride;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

public interface BudgetPort {
    List<Budget> findAll();
    Optional<Budget> findById(UUID id);
    Budget save(Budget budget);
    boolean exists(UUID id);
    void delete(UUID id);
    List<BudgetMonthlyOverride> findAllMonthlyOverrides();
    List<BudgetMonthlyOverride> findMonthlyOverridesByBudget(UUID budgetId);
    void saveMonthlyOverride(BudgetMonthlyOverride override);
    void deleteMonthlyOverridesByBudget(UUID budgetId);
    Map<String, UUID> findAllAssignments();
    void saveAssignment(String transactionKey, UUID budgetId);
    void deleteAssignment(String transactionKey);
    void deleteAssignmentsByBudget(UUID budgetId);
    Map<String, BigDecimal> findAllTransactionShares();
    void saveTransactionShare(String transactionKey, BigDecimal amount);
    void deleteTransactionShare(String transactionKey);
}
