package com.edubarg.personalbank.planning.domain.model;

import java.math.BigDecimal;
import java.util.UUID;

public record RecurringExpense(
        UUID id,
        String name,
        String emoji,
        BigDecimal amount,
        String currency,
        String frequency,
        Integer billingDay
) {
}
