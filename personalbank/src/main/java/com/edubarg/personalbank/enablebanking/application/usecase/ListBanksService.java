package com.edubarg.personalbank.enablebanking.application.usecase;

import com.edubarg.personalbank.enablebanking.application.port.input.ListBanksUseCase;
import com.edubarg.personalbank.enablebanking.application.port.output.BankAccountInformationPort;
import com.edubarg.personalbank.enablebanking.domain.model.Bank;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service("bankingListBanksService")
@RequiredArgsConstructor
public class ListBanksService implements ListBanksUseCase {
    private final BankAccountInformationPort bankAccounts;

    @Override
    public List<Bank> banks(String country, String customerType) {
        return bankAccounts.banks(country, customerType);
    }
}
