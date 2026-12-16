package com.edubarg.personalbank.enablebanking.domain.model;

import java.net.URI;
import java.time.OffsetDateTime;
import java.util.Map;

public record BankAuthorizationRequest(
        String bankName,
        String bankCountry,
        String state,
        URI redirectUrl,
        OffsetDateTime validUntil,
        String customerType,
        Boolean extendedHistory,
        String language,
        String customerId,
        String authenticationMethod,
        Map<String, Object> credentials
) {
}
