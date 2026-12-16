package com.edubarg.personalbank.authentication.application.usecase;

import com.edubarg.personalbank.authentication.application.port.input.LogoutUseCase;
import com.edubarg.personalbank.authentication.application.port.output.AuthSessionPort;
import java.time.Clock;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LogoutService implements LogoutUseCase {
    private final AuthSessionPort sessions;
    private final Clock clock;

    @Override
    public void logout(UUID sessionId, String username) {
        sessions.revoke(sessionId, username, clock.instant());
    }
}
