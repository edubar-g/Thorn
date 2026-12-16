package com.edubarg.personalbank.enablebanking.application.port.output;

import com.edubarg.personalbank.enablebanking.domain.model.*;
import java.util.List;
import java.util.UUID;

/** Synchronous application port exposing account information as domain models. */
public interface BankAccountInformationPort {
    List<Bank> banks(String country, String customerType);
    BankAuthorization startAuthorization(BankAuthorizationRequest request);
    AuthorizedBankSession authorizeSession(String code);
    BankSession session(UUID sessionId);
    void closeSession(UUID sessionId, BankCustomerContext customer);
    BankAccount accountDetails(UUID accountId, BankCustomerContext customer);
    List<BankBalance> balances(UUID accountId, BankCustomerContext customer);
    BankTransactionPage transactions(UUID accountId, BankTransactionQuery query, BankCustomerContext customer);
    BankTransaction transactionDetails(UUID accountId, String transactionId, BankCustomerContext customer);
}
