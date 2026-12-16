package com.edubarg.personalbank.personalbank.application.port.input;

import com.edubarg.personalbank.personalbank.domain.model.TransactionPage;
import com.edubarg.personalbank.personalbank.domain.model.TransactionQuery;

public interface GetAllTransactionsUseCase {
    TransactionPage transactions(TransactionQuery query);
}
