package com.edubarg.personalbank.enablebanking.application.usecase;

import com.edubarg.personalbank.enablebanking.application.port.input.GetBankTransactionsUseCase;
import com.edubarg.personalbank.enablebanking.application.port.output.BankAccountInformationPort;
import com.edubarg.personalbank.enablebanking.domain.model.BankTransactionPage;
import com.edubarg.personalbank.enablebanking.domain.model.BankTransactionQuery;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class GetBankTransactionsService implements GetBankTransactionsUseCase {
    private final BankAccountInformationPort bankAccounts;

    @Override
    public BankTransactionPage transactions(UUID accountId, BankTransactionQuery query) {
        return bankAccounts.transactions(accountId, query, null);
    }
}
