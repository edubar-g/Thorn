package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto;

import java.time.Instant;

public record SyncQuotaResponse(
        int maxSyncs,
        int remainingSyncs,
        Instant windowStartedAt,
        Instant windowResetAt,
        Instant lastSyncedAt
) {
}
