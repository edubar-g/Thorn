package com.edubarg.personalbank.authentication.infrastructure.adapter.output.security;

import com.edubarg.personalbank.authentication.application.port.output.SessionLifetimePort;
import java.time.Clock;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.convert.DurationStyle;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ConfiguredSessionLifetimeAdapter implements SessionLifetimePort {
    private final Clock clock;
    @Value("${authentication.jwt.token-ttl}")
    private String tokenTtl;

    @Override
    public Instant expiresAt() {
        return clock.instant().plus(DurationStyle.detectAndParse(tokenTtl));
    }
}
