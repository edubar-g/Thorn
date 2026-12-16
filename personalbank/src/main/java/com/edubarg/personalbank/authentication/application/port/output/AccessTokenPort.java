package com.edubarg.personalbank.authentication.application.port.output;

import com.edubarg.personalbank.authentication.domain.model.AccessToken;
import com.edubarg.personalbank.authentication.domain.model.AuthSession;

public interface AccessTokenPort {
    AccessToken issue(AuthSession session);
}
