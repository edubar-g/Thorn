package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record GoalRequest(
        String name,
        String emoji,
        BigDecimal currentAmount,
        BigDecimal targetAmount,
        String currency,
        UUID linkedAccountId,
        String targetDate
) {
}
