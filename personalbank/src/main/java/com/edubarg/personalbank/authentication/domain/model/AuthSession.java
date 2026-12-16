package com.edubarg.personalbank.authentication.domain.model;

import java.time.Instant;
import java.util.UUID;

public record AuthSession(UUID id, String username, Instant expiresAt, Instant revokedAt) {
}
