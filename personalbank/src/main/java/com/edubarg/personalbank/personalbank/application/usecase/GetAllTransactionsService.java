package com.edubarg.personalbank.personalbank.application.usecase;

import com.edubarg.personalbank.personalbank.application.port.input.GetAllTransactionsUseCase;
import com.edubarg.personalbank.personalbank.application.port.output.PersonalBankPort;
import com.edubarg.personalbank.personalbank.domain.model.TransactionPage;
import com.edubarg.personalbank.personalbank.domain.model.TransactionQuery;
import com.edubarg.personalbank.personalbank.domain.service.TransactionTextSanitizer;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class GetAllTransactionsService implements GetAllTransactionsUseCase {
    private final PersonalBankPort accounts;

    @Override
    public TransactionPage transactions(TransactionQuery query) {
        return TransactionTextSanitizer.sanitize(accounts.findAllTransactions(query));
    }
}
