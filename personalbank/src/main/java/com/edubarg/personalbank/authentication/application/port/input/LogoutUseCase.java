package com.edubarg.personalbank.authentication.application.port.input;

import java.util.UUID;

public interface LogoutUseCase {
    void logout(UUID sessionId, String username);
}
