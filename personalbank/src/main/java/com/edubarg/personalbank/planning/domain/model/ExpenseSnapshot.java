package com.edubarg.personalbank.planning.domain.model;

import java.math.BigDecimal;

public record ExpenseSnapshot(
        String transactionKey,
        BigDecimal amount
) {
}
