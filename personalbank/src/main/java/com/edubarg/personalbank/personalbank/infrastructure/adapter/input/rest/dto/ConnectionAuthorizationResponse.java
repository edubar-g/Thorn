package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto;

import java.net.URI;
import java.util.UUID;

public record ConnectionAuthorizationResponse(
        URI url,
        UUID authorizationId,
        String customerIdHash
) {
}
