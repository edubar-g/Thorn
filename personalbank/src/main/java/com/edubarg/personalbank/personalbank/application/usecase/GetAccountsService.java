package com.edubarg.personalbank.personalbank.application.usecase;

import com.edubarg.personalbank.personalbank.application.port.input.GetAccountsUseCase;
import com.edubarg.personalbank.personalbank.application.port.output.PersonalBankPort;
import com.edubarg.personalbank.personalbank.domain.model.AccountSummary;
import com.edubarg.personalbank.personalbank.domain.model.AccountSyncQuota;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class GetAccountsService implements GetAccountsUseCase {
    private final PersonalBankPort accounts;
    private final Clock clock;

    @Override
    public List<AccountSummary> accounts() {
        Instant now = clock.instant();
        return accounts.findAccounts().stream()
                .map(account -> {
                    AccountSyncQuota quota = AccountSyncQuota.normalize(
                            accounts.findSyncQuota(account.identificationHash())
                                    .orElseGet(AccountSyncQuota::initial),
                            now);
                    return new AccountSummary(
                            account,
                            accounts.findBalances(account.identificationHash()),
                            quota);
                })
                .toList();
    }
}
