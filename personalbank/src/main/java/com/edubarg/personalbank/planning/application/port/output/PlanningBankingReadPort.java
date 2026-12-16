package com.edubarg.personalbank.planning.application.port.output;

import com.edubarg.personalbank.planning.domain.model.ExpenseSnapshot;
import com.edubarg.personalbank.planning.domain.model.LinkedAccountSnapshot;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

public interface PlanningBankingReadPort {
    Map<UUID, LinkedAccountSnapshot> findConnectedAccounts();
    List<ExpenseSnapshot> findExpenses(LocalDate dateFrom, LocalDate dateTo);
    Optional<BigDecimal> findIncomeAmount(String transactionKey, LocalDate date);
}
