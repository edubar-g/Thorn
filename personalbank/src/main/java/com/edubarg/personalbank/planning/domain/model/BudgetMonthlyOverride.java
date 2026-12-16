package com.edubarg.personalbank.planning.domain.model;

import java.math.BigDecimal;
import java.util.UUID;

public record BudgetMonthlyOverride(
        UUID budgetId,
        String yearMonth,
        BigDecimal limitAmount,
        boolean active
) {
}
