package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record BudgetResponse(
        UUID id,
        String name,
        String emoji,
        BigDecimal limitAmount,
        BigDecimal spentAmount,
        String currency
) {
}
