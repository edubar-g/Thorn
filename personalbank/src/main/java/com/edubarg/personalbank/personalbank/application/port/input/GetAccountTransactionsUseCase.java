package com.edubarg.personalbank.personalbank.application.port.input;

import com.edubarg.personalbank.personalbank.domain.model.TransactionPage;
import com.edubarg.personalbank.personalbank.domain.model.TransactionQuery;
import java.util.UUID;

public interface GetAccountTransactionsUseCase {
    TransactionPage transactions(UUID accountId, TransactionQuery query);
}
