package com.edubarg.personalbank.personalbank.domain.model;

import java.time.Duration;
import java.time.Instant;

public record AccountSyncQuota(
        int maxSyncs,
        int remainingSyncs,
        Instant windowStartedAt,
        Instant windowResetAt,
        Instant lastSyncedAt
) {
    public static final int DEFAULT_MAX_SYNCS = 4;
    public static final Duration DEFAULT_WINDOW_DURATION = Duration.ofHours(24);

    public static AccountSyncQuota initial() {
        return new AccountSyncQuota(DEFAULT_MAX_SYNCS, DEFAULT_MAX_SYNCS, null, null, null);
    }

    public static AccountSyncQuota normalize(AccountSyncQuota quota, Instant now) {
        if (quota.windowResetAt != null && !now.isBefore(quota.windowResetAt)) {
            return new AccountSyncQuota(quota.maxSyncs, quota.maxSyncs, null, null, quota.lastSyncedAt);
        }
        return quota;
    }

    public static AccountSyncQuota recordSync(AccountSyncQuota quota, Instant now) {
        AccountSyncQuota current = normalize(quota, now);
        Instant startedAt = current.windowStartedAt != null ? current.windowStartedAt : now;
        Instant resetAt = current.windowResetAt != null
                ? current.windowResetAt
                : startedAt.plus(DEFAULT_WINDOW_DURATION);
        int nextRemaining = Math.max(0, current.remainingSyncs - 1);
        return new AccountSyncQuota(current.maxSyncs, nextRemaining, startedAt, resetAt, now);
    }

    public static AccountSyncQuota markExhausted(AccountSyncQuota quota, Instant now, Instant retryAfter) {
        AccountSyncQuota current = normalize(quota, now);
        Instant startedAt = current.windowStartedAt != null ? current.windowStartedAt : now;
        Instant resetAt;
        if (retryAfter != null && retryAfter.isAfter(now)) {
            resetAt = retryAfter;
        } else if (current.windowResetAt != null && current.windowResetAt.isAfter(now)) {
            resetAt = current.windowResetAt;
        } else {
            resetAt = startedAt.plus(DEFAULT_WINDOW_DURATION);
        }
        return new AccountSyncQuota(current.maxSyncs, 0, startedAt, resetAt, current.lastSyncedAt);
    }
}
