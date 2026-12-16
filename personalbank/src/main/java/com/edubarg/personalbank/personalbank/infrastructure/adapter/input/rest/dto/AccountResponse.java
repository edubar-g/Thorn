package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record AccountResponse(
        UUID id, UUID sessionId, String bankName, String displayName, String bankCountry, String iban, String holderName,
        String description, String currency, String accountType, OffsetDateTime validUntil,
        List<BalanceResponse> balances, SyncQuotaResponse syncQuota
) {
}
