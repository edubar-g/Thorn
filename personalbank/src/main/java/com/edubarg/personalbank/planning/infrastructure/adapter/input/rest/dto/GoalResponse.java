package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record GoalResponse(
        UUID id,
        String name,
        String emoji,
        BigDecimal currentAmount,
        BigDecimal effectiveCurrentAmount,
        BigDecimal targetAmount,
        String currency,
        UUID linkedAccountId,
        String linkedAccountLabel,
        String targetDate
) {
}
