package com.edubarg.personalbank.enablebanking.application.port.input;

import com.edubarg.personalbank.enablebanking.domain.model.BankTransactionPage;
import com.edubarg.personalbank.enablebanking.domain.model.BankTransactionQuery;
import java.util.UUID;

public interface GetBankTransactionsUseCase {
    BankTransactionPage transactions(UUID accountId, BankTransactionQuery query);
}
