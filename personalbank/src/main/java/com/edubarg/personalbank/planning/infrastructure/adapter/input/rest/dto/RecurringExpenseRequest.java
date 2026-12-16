package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto;

import java.math.BigDecimal;

public record RecurringExpenseRequest(
        String name,
        String emoji,
        BigDecimal amount,
        String currency,
        String frequency,
        Integer billingDay
) {
}
