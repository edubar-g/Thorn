package com.edubarg.personalbank.planning.application.port.output;

import com.edubarg.personalbank.planning.domain.model.ExpenseSnapshot;
import com.edubarg.personalbank.planning.domain.model.LinkedAccountSnapshot;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public interface PlanningBankingReadPort {
    Map<UUID, LinkedAccountSnapshot> findConnectedAccounts();
    List<ExpenseSnapshot> findExpenses(LocalDate dateFrom, LocalDate dateTo);
}
