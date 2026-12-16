package com.edubarg.personalbank.authentication.application.port.output;

import java.time.Instant;

public interface SessionLifetimePort {
    Instant expiresAt();
}
