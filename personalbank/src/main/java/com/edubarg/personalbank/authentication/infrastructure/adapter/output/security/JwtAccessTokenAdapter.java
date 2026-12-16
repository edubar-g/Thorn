package com.edubarg.personalbank.authentication.infrastructure.adapter.output.security;

import com.edubarg.personalbank.authentication.application.port.output.AccessTokenPort;
import com.edubarg.personalbank.authentication.domain.model.AccessToken;
import com.edubarg.personalbank.authentication.domain.model.AuthSession;
import java.time.Clock;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class JwtAccessTokenAdapter implements AccessTokenPort {
    private final JwtEncoder encoder;
    private final Clock clock;
    @Value("${authentication.jwt.issuer}")
    private String issuer;
    @Value("${authentication.jwt.audience}")
    private String audience;

    @Override
    public AccessToken issue(AuthSession session) {
        JwtClaimsSet claims = JwtClaimsSet.builder().issuer(issuer).subject(session.username())
                .audience(List.of(audience)).issuedAt(clock.instant()).expiresAt(session.expiresAt())
                .id(session.id().toString()).build();
        String token = encoder.encode(JwtEncoderParameters.from(
                JwsHeader.with(SignatureAlgorithm.RS256).build(), claims)).getTokenValue();
        return new AccessToken(token, "Bearer", session.expiresAt());
    }
}
