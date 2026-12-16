package com.edubarg.personalbank.personalbank.application.port.input;

import com.edubarg.personalbank.personalbank.domain.model.Authorization;
import com.edubarg.personalbank.personalbank.domain.model.ConnectionRequest;

public interface StartConnectionAuthorizationUseCase {
    Authorization startAuthorization(ConnectionRequest request);
}
