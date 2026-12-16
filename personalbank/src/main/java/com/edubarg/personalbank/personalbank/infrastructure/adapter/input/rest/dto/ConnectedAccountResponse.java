package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ConnectedAccountResponse(
        UUID id, UUID sessionId, String bankName, String bankCountry, String iban,
        String otherIdentification, String identificationHash, String holderName, String description,
        String currency, String accountType, OffsetDateTime validUntil
) {
}
