package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto;

import java.net.URI;
import java.time.OffsetDateTime;
import java.util.Map;

public record ConnectionAuthorizationRequest(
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
