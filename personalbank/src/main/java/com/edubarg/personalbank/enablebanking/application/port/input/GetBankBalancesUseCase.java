package com.edubarg.personalbank.enablebanking.application.port.input;

import com.edubarg.personalbank.enablebanking.domain.model.BankBalance;
import java.util.List;
import java.util.UUID;

public interface GetBankBalancesUseCase {
    List<BankBalance> balances(UUID accountId);
}
