package com.edubarg.personalbank.authentication.infrastructure.adapter.input.rest.dto;

import java.time.Instant;

public record LoginResponse(String accessToken, String tokenType, Instant expiresAt) {
}
