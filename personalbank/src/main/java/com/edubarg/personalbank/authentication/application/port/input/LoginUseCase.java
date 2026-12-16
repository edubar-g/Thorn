package com.edubarg.personalbank.authentication.application.port.input;

import com.edubarg.personalbank.authentication.domain.model.AccessToken;

public interface LoginUseCase {
    AccessToken login(String username, String password);
}
