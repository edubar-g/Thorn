package com.edubarg.personalbank.enablebanking.application.port.input;

import com.edubarg.personalbank.enablebanking.domain.model.AuthorizedBankSession;

public interface AuthorizeBankSessionUseCase {
    AuthorizedBankSession authorizeSession(String code);
}
