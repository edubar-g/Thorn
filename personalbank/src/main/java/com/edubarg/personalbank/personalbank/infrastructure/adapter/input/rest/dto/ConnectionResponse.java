package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record ConnectionResponse(
        UUID sessionId, OffsetDateTime validUntil, List<ConnectedAccountResponse> accounts
) {
}
