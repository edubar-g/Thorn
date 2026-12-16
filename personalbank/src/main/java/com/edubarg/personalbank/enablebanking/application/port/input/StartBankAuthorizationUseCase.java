package com.edubarg.personalbank.enablebanking.application.port.input;

import com.edubarg.personalbank.enablebanking.domain.model.BankAuthorization;
import com.edubarg.personalbank.enablebanking.domain.model.BankAuthorizationRequest;

public interface StartBankAuthorizationUseCase {
    BankAuthorization startAuthorization(BankAuthorizationRequest request);
}
