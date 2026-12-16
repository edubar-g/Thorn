package com.edubarg.personalbank.personalbank.application.port.output;

import com.edubarg.personalbank.personalbank.domain.model.*;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PersonalBankPort {
    void saveAccounts(List<ConnectedAccount> accounts);
    List<ConnectedAccount> findAccounts();
    ConnectedAccount findAccount(UUID accountId);
    void updateDisplayName(UUID accountId, String displayName);
    void saveAccountData(String identificationHash, List<Balance> balances, List<Transaction> transactions);
    List<Balance> findBalances(String identificationHash);
    Optional<AccountSyncQuota> findSyncQuota(String identificationHash);
    void saveSyncQuota(String identificationHash, AccountSyncQuota quota);
    TransactionPage findTransactions(UUID accountId, TransactionQuery query);
    TransactionPage findAllTransactions(TransactionQuery query);
    void markInternalTransfer(String transactionKey);
    void unmarkInternalTransfer(String transactionKey);
}
