package com.edubarg.personalbank.personalbank.application.port.input;

import java.util.UUID;

public interface SyncAccountDataUseCase {
    void synchronize(UUID accountId);
}
