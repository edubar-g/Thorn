package com.edubarg.personalbank.personalbank.domain.model;

import java.math.BigDecimal;

public record Money(
        BigDecimal amount,
        String currency
) {
}
