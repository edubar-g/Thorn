package com.edubarg.personalbank.personalbank.application.usecase;

import com.edubarg.personalbank.personalbank.application.port.input.ConnectAccountsUseCase;
import com.edubarg.personalbank.personalbank.application.port.input.SyncAccountDataUseCase;
import com.edubarg.personalbank.personalbank.application.port.output.ConnectedBankingPort;
import com.edubarg.personalbank.personalbank.application.port.output.PersonalBankPort;
import com.edubarg.personalbank.personalbank.domain.model.Connection;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ConnectAccountsService implements ConnectAccountsUseCase {
    private final ConnectedBankingPort banking;
    private final PersonalBankPort accounts;
    private final SyncAccountDataUseCase syncAccountData;

    @Override
    public Connection connect(String code) {
        Connection connection = banking.connect(code);
        accounts.saveAccounts(connection.accounts());
        connection.accounts().forEach(account -> syncAccountData.synchronize(account.id()));
        return connection;
    }
}
