package com.edubarg.personalbank.enablebanking.domain.model;

import java.math.BigDecimal;

public record Money(
        BigDecimal amount,
        String currency
) {
}
