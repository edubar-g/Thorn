package com.edubarg.personalbank.planning.domain.model;

import java.math.BigDecimal;

public record MonthlyLimitSummary(
        BigDecimal limitAmount,
        BigDecimal spentAmount,
        BigDecimal remainingAmount,
        String currency
) {
}
