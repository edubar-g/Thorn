package com.edubarg.personalbank.authentication.application.usecase;

import com.edubarg.personalbank.authentication.application.port.input.LoginUseCase;
import com.edubarg.personalbank.authentication.application.port.output.*;
import com.edubarg.personalbank.authentication.domain.model.*;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LoginService implements LoginUseCase {
    private final AuthUserPort users;
    private final AuthSessionPort sessions;
    private final PasswordHashPort passwords;
    private final AccessTokenPort tokens;
    private final SessionLifetimePort lifetime;

    @Override
    public AccessToken login(String username, String password) {
        String hash = users.find(username).map(AuthUser::passwordHash).orElse(null);
        if (!passwords.matches(password, hash)) {
            throw new BadCredentialsException("Invalid credentials");
        }
        AuthSession session = new AuthSession(UUID.randomUUID(), username, lifetime.expiresAt(), null);
        AccessToken token = tokens.issue(session);
        sessions.save(session);
        return token;
    }
}
