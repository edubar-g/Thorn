package com.edubarg.personalbank.personalbank.domain.model;

import java.net.URI;
import java.util.UUID;

public record Authorization(
        URI url,
        UUID authorizationId,
        String customerIdHash
) {
}
