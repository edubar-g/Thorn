package com.edubarg.personalbank.enablebanking.application.usecase;

import com.edubarg.personalbank.enablebanking.application.port.input.AuthorizeBankSessionUseCase;
import com.edubarg.personalbank.enablebanking.application.port.output.BankAccountInformationPort;
import com.edubarg.personalbank.enablebanking.domain.model.AuthorizedBankSession;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthorizeBankSessionService implements AuthorizeBankSessionUseCase {
    private final BankAccountInformationPort bankAccounts;

    @Override
    public AuthorizedBankSession authorizeSession(String code) {
        return bankAccounts.authorizeSession(code);
    }
}
