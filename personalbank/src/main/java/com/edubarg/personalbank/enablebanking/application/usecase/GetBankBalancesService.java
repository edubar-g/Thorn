package com.edubarg.personalbank.enablebanking.application.usecase;

import com.edubarg.personalbank.enablebanking.application.port.input.GetBankBalancesUseCase;
import com.edubarg.personalbank.enablebanking.application.port.output.BankAccountInformationPort;
import com.edubarg.personalbank.enablebanking.domain.model.BankBalance;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class GetBankBalancesService implements GetBankBalancesUseCase {
    private final BankAccountInformationPort bankAccounts;

    @Override
    public List<BankBalance> balances(UUID accountId) {
        return bankAccounts.balances(accountId, null);
    }
}
