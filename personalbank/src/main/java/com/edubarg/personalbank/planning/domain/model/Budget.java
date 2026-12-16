package com.edubarg.personalbank.planning.domain.model;

import java.math.BigDecimal;
import java.util.UUID;

public record Budget(
        UUID id,
        String name,
        String emoji,
        BigDecimal limitAmount,
        String currency,
        String createdMonth
) {
}
