package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto;

import java.time.LocalDate;
import java.time.OffsetDateTime;

public record BalanceResponse(
        String name,
        String type,
        MoneyResponse money,
        OffsetDateTime lastChangedAt,
        LocalDate referenceDate,
        String lastTransactionReference
) {
}
