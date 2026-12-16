package com.edubarg.personalbank.authentication.infrastructure.config;

import com.edubarg.personalbank.authentication.infrastructure.adapter.input.security.ActiveSessionJwtValidator;
import com.edubarg.personalbank.security.MountedKeys;
import java.io.IOException;
import java.io.InputStream;
import java.security.KeyPair;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.time.Clock;
import java.util.List;
import java.util.Objects;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.converter.RsaKeyConverters;
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.*;

@Configuration(proxyBeanMethods = false)
public class AuthenticationConfiguration {
    @Bean
    Clock authenticationClock() {
        return Clock.systemUTC();
    }

    @Bean
    PasswordEncoder passwordEncoder(@Value("${authentication.argon2.salt-length}") int saltLength,
            @Value("${authentication.argon2.hash-length}") int hashLength,
            @Value("${authentication.argon2.parallelism}") int parallelism,
            @Value("${authentication.argon2.memory-kib}") int memoryKiB,
            @Value("${authentication.argon2.iterations}") int iterations) {
        return new Argon2PasswordEncoder(saltLength, hashLength, parallelism, memoryKiB, iterations);
    }

    @Bean
    KeyPair authenticationSigningKeys() throws IOException {
        try (InputStream privateInput = MountedKeys.require(MountedKeys.Key.JWT_PRIVATE).getInputStream();
             InputStream publicInput = MountedKeys.require(MountedKeys.Key.JWT_PUBLIC).getInputStream()) {
            return new KeyPair(RsaKeyConverters.x509().convert(publicInput),
                    RsaKeyConverters.pkcs8().convert(privateInput));
        }
    }

    @Bean
    JwtEncoder jwtEncoder(KeyPair authenticationSigningKeys) {
        return NimbusJwtEncoder.withKeyPair((RSAPublicKey) authenticationSigningKeys.getPublic(),
                (RSAPrivateKey) authenticationSigningKeys.getPrivate()).build();
    }

    @Bean
    JwtDecoder jwtDecoder(KeyPair authenticationSigningKeys, ActiveSessionJwtValidator sessions,
            @Value("${authentication.jwt.issuer}") String issuer,
            @Value("${authentication.jwt.audience}") String audience) {
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withPublicKey((RSAPublicKey) authenticationSigningKeys.getPublic()).build();
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                JwtValidators.createDefaultWithIssuer(issuer),
                new JwtClaimValidator<List<String>>("aud", values -> Objects.nonNull(values) && values.contains(audience)),
                sessions));
        return decoder;
    }
}
