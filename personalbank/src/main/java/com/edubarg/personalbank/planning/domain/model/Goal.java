package com.edubarg.personalbank.planning.domain.model;

import java.math.BigDecimal;
import java.util.UUID;

public record Goal(
        UUID id,
        String name,
        String emoji,
        BigDecimal currentAmount,
        BigDecimal targetAmount,
        String currency,
        UUID linkedAccountId,
        String targetDate
) {
}
