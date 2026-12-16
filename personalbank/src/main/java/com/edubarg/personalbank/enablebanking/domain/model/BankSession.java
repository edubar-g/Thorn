package com.edubarg.personalbank.enablebanking.domain.model;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record BankSession(
        String status,
        List<UUID> accountIds,
        List<BankSessionAccount> accounts,
        String bankName,
        String bankCountry,
        String customerType,
        String customerIdHash,
        BankConsent consent,
        OffsetDateTime createdAt,
        OffsetDateTime authorizedAt,
        OffsetDateTime closedAt
) {
}
