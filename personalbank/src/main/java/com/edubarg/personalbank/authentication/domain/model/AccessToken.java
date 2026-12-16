package com.edubarg.personalbank.authentication.domain.model;

import java.time.Instant;

public record AccessToken(String accessToken, String tokenType, Instant expiresAt) {
}
