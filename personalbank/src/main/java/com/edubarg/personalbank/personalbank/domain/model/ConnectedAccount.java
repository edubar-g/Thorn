package com.edubarg.personalbank.personalbank.domain.model;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ConnectedAccount(
        UUID id, UUID sessionId, String bankName, String displayName, String bankCountry, String iban,
        String otherIdentification, String identificationHash, String holderName, String description,
        String currency, String accountType, OffsetDateTime validUntil
) {
}
