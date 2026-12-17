package com.edubarg.personalbank.planning.application.port.input;

import com.edubarg.personalbank.planning.domain.model.Budget;
import com.edubarg.personalbank.planning.domain.model.BudgetSummary;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public interface ManageBudgetsUseCase {
    List<BudgetSummary> list(LocalDate dateFrom, LocalDate dateTo, String month);
    Budget create(Budget budget, String month);
    Budget update(UUID id, Budget budget, String month);
    void delete(UUID id, String month);
    Map<String, UUID> listAssignments();
    void assignTransaction(String transactionKey, UUID budgetId);
    Map<String, BigDecimal> listTransactionShares();
    void setTransactionShare(String transactionKey, BigDecimal amount);
}
