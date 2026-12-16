package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record RecurringExpenseResponse(
        UUID id,
        String name,
        String emoji,
        BigDecimal amount,
        String currency,
        String frequency,
        Integer billingDay
) {
}
