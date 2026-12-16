package com.edubarg.personalbank.personalbank.domain.model;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record Connection(
        UUID sessionId, OffsetDateTime validUntil, List<ConnectedAccount> accounts
) {
}
