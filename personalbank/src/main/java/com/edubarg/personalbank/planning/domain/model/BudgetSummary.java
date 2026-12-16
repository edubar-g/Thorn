package com.edubarg.personalbank.planning.domain.model;

import java.math.BigDecimal;
import java.util.UUID;

public record BudgetSummary(
        UUID id,
        String name,
        String emoji,
        BigDecimal limitAmount,
        BigDecimal spentAmount,
        String currency
) {
}
