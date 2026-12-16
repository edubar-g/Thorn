package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto;

import java.math.BigDecimal;

public record BudgetRequest(
        String name,
        String emoji,
        BigDecimal limitAmount,
        String currency
) {
}
