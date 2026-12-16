package com.edubarg.personalbank.planning.domain.model;

import java.math.BigDecimal;
import java.util.UUID;

public record GoalSummary(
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
