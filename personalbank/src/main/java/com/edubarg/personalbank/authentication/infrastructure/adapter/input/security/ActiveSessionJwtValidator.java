package com.edubarg.personalbank.authentication.infrastructure.adapter.input.security;

import com.edubarg.personalbank.authentication.application.port.output.AuthSessionPort;
import java.time.Clock;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
@RequiredArgsConstructor
public class ActiveSessionJwtValidator implements OAuth2TokenValidator<Jwt> {
    private final AuthSessionPort sessions;
    private final Clock clock;

    @Override
    public OAuth2TokenValidatorResult validate(Jwt jwt) {
        if (StringUtils.hasText(jwt.getId()) && StringUtils.hasText(jwt.getSubject())) {
            try {
                if (sessions.isActive(UUID.fromString(jwt.getId()), jwt.getSubject(), clock.instant())) {
                    return OAuth2TokenValidatorResult.success();
                }
            } catch (IllegalArgumentException exception) {
                return invalidSession();
            }
        }
        return invalidSession();
    }

    private OAuth2TokenValidatorResult invalidSession() {
        return OAuth2TokenValidatorResult.failure(new OAuth2Error(OAuth2ErrorCodes.INVALID_TOKEN));
    }
}
