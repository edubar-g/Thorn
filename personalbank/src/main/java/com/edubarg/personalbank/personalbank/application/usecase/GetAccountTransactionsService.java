package com.edubarg.personalbank.personalbank.application.usecase;

import com.edubarg.personalbank.personalbank.application.port.input.GetAccountTransactionsUseCase;
import com.edubarg.personalbank.personalbank.application.port.output.PersonalBankPort;
import com.edubarg.personalbank.personalbank.domain.model.TransactionPage;
import com.edubarg.personalbank.personalbank.domain.model.TransactionQuery;
import com.edubarg.personalbank.personalbank.domain.service.TransactionTextSanitizer;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class GetAccountTransactionsService implements GetAccountTransactionsUseCase {
    private final PersonalBankPort accounts;

    @Override
    public TransactionPage transactions(UUID accountId, TransactionQuery query) {
        return TransactionTextSanitizer.sanitize(accounts.findTransactions(accountId, query));
    }
}
