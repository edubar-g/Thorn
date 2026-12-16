package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto;

import java.math.BigDecimal;

public record MoneyResponse(
        BigDecimal amount,
        String currency
) {
}
