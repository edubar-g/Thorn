package com.edubarg.personalbank.enablebanking.domain.model;

import java.time.OffsetDateTime;

public record BankConsent(
        OffsetDateTime validUntil,
        Boolean balances,
        Boolean transactions,
        Boolean extendedHistory
) {
}
