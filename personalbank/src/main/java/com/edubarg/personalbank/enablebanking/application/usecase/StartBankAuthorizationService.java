package com.edubarg.personalbank.enablebanking.application.usecase;

import com.edubarg.personalbank.enablebanking.application.port.input.StartBankAuthorizationUseCase;
import com.edubarg.personalbank.enablebanking.application.port.output.BankAccountInformationPort;
import com.edubarg.personalbank.enablebanking.domain.model.BankAuthorization;
import com.edubarg.personalbank.enablebanking.domain.model.BankAuthorizationRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class StartBankAuthorizationService implements StartBankAuthorizationUseCase {
    private final BankAccountInformationPort bankAccounts;

    @Override
    public BankAuthorization startAuthorization(BankAuthorizationRequest request) {
        return bankAccounts.startAuthorization(request);
    }
}
