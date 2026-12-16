package com.edubarg.personalbank.authentication.infrastructure.adapter.output.security;

import com.edubarg.personalbank.authentication.application.port.output.PasswordHashPort;
import jakarta.annotation.PostConstruct;
import java.util.Objects;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class Argon2PasswordAdapter implements PasswordHashPort {
    private final PasswordEncoder encoder;
    private String dummyHash;

    @PostConstruct
    void initializeDummyHash() {
        dummyHash = encoder.encode(UUID.randomUUID().toString());
    }

    @Override
    public boolean matches(String password, String hash) {
        boolean matches = encoder.matches(Objects.isNull(password) ? "" : password,
                Objects.isNull(hash) ? dummyHash : hash);
        return Objects.nonNull(hash) && Objects.nonNull(password) && matches;
    }
}
