package com.edubarg.personalbank.planning.domain.model;

import java.math.BigDecimal;
import java.util.UUID;

public record LinkedAccountSnapshot(
        UUID accountId,
        String label,
        BigDecimal balance,
        String currency
) {
}
