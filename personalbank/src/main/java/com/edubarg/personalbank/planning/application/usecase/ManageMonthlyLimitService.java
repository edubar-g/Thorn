package com.edubarg.personalbank.planning.application.usecase;

import com.edubarg.personalbank.planning.application.port.input.ManageBudgetsUseCase;
import com.edubarg.personalbank.planning.application.port.input.ManageMonthlyLimitUseCase;
import com.edubarg.personalbank.planning.application.port.output.PlanningBankingReadPort;
import com.edubarg.personalbank.planning.domain.model.BudgetSummary;
import com.edubarg.personalbank.planning.domain.model.ExpenseSnapshot;
import com.edubarg.personalbank.planning.domain.model.MonthlyLimitSummary;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class ManageMonthlyLimitService implements ManageMonthlyLimitUseCase {
    private static final String DEFAULT_CURRENCY = "EUR";

    private final ManageBudgetsUseCase budgets;
    private final PlanningBankingReadPort banking;

    @Override
    public MonthlyLimitSummary get(LocalDate dateFrom, LocalDate dateTo, String month) {
        List<BudgetSummary> activeBudgets = budgets.list(dateFrom, dateTo, month);
        BigDecimal totalSpent = banking.findExpenses(dateFrom, dateTo).stream()
                .map(ExpenseSnapshot::amount)
                .filter(Objects::nonNull)
                .map(BigDecimal::abs)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (activeBudgets.isEmpty()) {
            return new MonthlyLimitSummary(null, totalSpent, null, DEFAULT_CURRENCY);
        }

        BigDecimal totalBudgeted = activeBudgets.stream()
                .map(BudgetSummary::limitAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal remaining = totalBudgeted.subtract(totalSpent);
        String currency = activeBudgets.stream()
                .map(BudgetSummary::currency)
                .filter(StringUtils::hasText)
                .findFirst()
                .orElse(DEFAULT_CURRENCY);

        return new MonthlyLimitSummary(totalBudgeted, totalSpent, remaining, currency);
    }
}
