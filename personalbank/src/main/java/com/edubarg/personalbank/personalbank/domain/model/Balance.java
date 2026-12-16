package com.edubarg.personalbank.personalbank.domain.model;

import java.time.LocalDate;
import java.time.OffsetDateTime;

public record Balance(
        String name,
        String type,
        Money money,
        OffsetDateTime lastChangedAt,
        LocalDate referenceDate,
        String lastTransactionReference
) {
}
