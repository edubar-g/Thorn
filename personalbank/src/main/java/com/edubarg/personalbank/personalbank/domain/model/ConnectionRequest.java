package com.edubarg.personalbank.personalbank.domain.model;

import java.net.URI;
import java.time.OffsetDateTime;
import java.util.Map;

public record ConnectionRequest(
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
