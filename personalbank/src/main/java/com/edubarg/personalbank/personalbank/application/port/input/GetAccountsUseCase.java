package com.edubarg.personalbank.personalbank.application.port.input;

import com.edubarg.personalbank.personalbank.domain.model.AccountSummary;
import java.util.List;

public interface GetAccountsUseCase {
    List<AccountSummary> accounts();
}
