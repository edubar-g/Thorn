package com.edubarg.personalbank.authentication.application.port.output;

import com.edubarg.personalbank.authentication.domain.model.AuthSession;
import java.util.UUID;
import java.time.Instant;

public interface AuthSessionPort {
    void save(AuthSession session);
    void revoke(UUID sessionId, String username, Instant now);
    boolean isActive(UUID sessionId, String username, Instant now);
}
