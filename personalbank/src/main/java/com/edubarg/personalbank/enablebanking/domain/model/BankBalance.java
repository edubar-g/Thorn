package com.edubarg.personalbank.enablebanking.domain.model;

import java.time.LocalDate;
import java.time.OffsetDateTime;

public record BankBalance(
        String name,
        String type,
        Money money,
        OffsetDateTime lastChangedAt,
        LocalDate referenceDate,
        String lastTransactionReference
) {
}
