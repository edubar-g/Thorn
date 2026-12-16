package com.edubarg.personalbank.personalbank.application.port.input;

import java.util.UUID;

public interface UpdateAccountDisplayNameUseCase {
    void updateDisplayName(UUID accountId, String displayName);
}
