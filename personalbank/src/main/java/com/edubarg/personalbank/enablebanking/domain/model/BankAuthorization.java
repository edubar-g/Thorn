package com.edubarg.personalbank.enablebanking.domain.model;

import java.net.URI;
import java.util.UUID;

public record BankAuthorization(
        URI url,
        UUID authorizationId,
        String customerIdHash
) {
}
