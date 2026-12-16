package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking;

import com.edubarg.personalbank.enablebanking.application.port.output.BankAccountInformationPort;
import com.edubarg.personalbank.enablebanking.domain.model.AuthorizedBankSession;
import com.edubarg.personalbank.enablebanking.domain.model.Bank;
import com.edubarg.personalbank.enablebanking.domain.model.BankAccount;
import com.edubarg.personalbank.enablebanking.domain.model.BankAuthorization;
import com.edubarg.personalbank.enablebanking.domain.model.BankAuthorizationRequest;
import com.edubarg.personalbank.enablebanking.domain.model.BankBalance;
import com.edubarg.personalbank.enablebanking.domain.model.BankCustomerContext;
import com.edubarg.personalbank.enablebanking.domain.model.BankSession;
import com.edubarg.personalbank.enablebanking.domain.model.BankTransaction;
import com.edubarg.personalbank.enablebanking.domain.model.BankTransactionPage;
import com.edubarg.personalbank.enablebanking.domain.model.BankTransactionQuery;
import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto.AccountResourceResponse;
import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto.AuthorizeSessionResponse;
import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto.GetAspspsResponse;
import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto.GetSessionResponse;
import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto.HalBalancesResponse;
import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto.HalTransactionsResponse;
import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto.StartAuthorizationRequest;
import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto.StartAuthorizationResponse;
import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto.TransactionResponse;
import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.mapper.EnableBankingMapper;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/** Coordinates provider calls and maps their responses to the application port. */
@Component
@ConditionalOnProperty(name = "enable-banking.enabled", havingValue = "true")
@RequiredArgsConstructor
public final class EnableBankingAccountInformationAdapter implements BankAccountInformationPort {
    private final EnableBankingClient client;
    private final EnableBankingMapper mapper;

    @Override
    public List<Bank> banks(String country, String customerType) {
        GetAspspsResponse response = client.banks(country, customerType).block();
        return mapper.aspspDataResponseListToDomainList(response.aspsps());
    }

    @Override
    public BankAuthorization startAuthorization(BankAuthorizationRequest request) {
        StartAuthorizationRequest body = mapper.bankAuthorizationRequestDomainToStartAuthorizationRequest(request);
        StartAuthorizationResponse response = client.startAuthorization(body).block();
        return mapper.startAuthorizationResponseToDomain(response);
    }

    @Override
    public AuthorizedBankSession authorizeSession(String code) {
        AuthorizeSessionResponse response = client.authorizeSession(code).block();
        return mapper.authorizeSessionResponseToDomain(response);
    }

    @Override
    public BankSession session(UUID sessionId) {
        GetSessionResponse response = client.session(sessionId).block();
        return mapper.getSessionResponseToDomain(response);
    }

    @Override
    public void closeSession(UUID sessionId, BankCustomerContext customer) {
        client.closeSession(sessionId, customer).block();
    }

    @Override
    public BankAccount accountDetails(UUID accountId, BankCustomerContext customer) {
        AccountResourceResponse response = client.accountDetails(accountId, customer).block();
        return mapper.accountResourceResponseToDomain(response);
    }

    @Override
    public List<BankBalance> balances(UUID accountId, BankCustomerContext customer) {
        HalBalancesResponse response = client.balances(accountId, customer).block();
        return mapper.balanceResourceResponseListToDomainList(response.balances());
    }

    @Override
    public BankTransactionPage transactions(UUID accountId, BankTransactionQuery query, BankCustomerContext customer) {
        HalTransactionsResponse response = client.transactions(accountId, query, customer).block();
        return mapper.halTransactionsResponseToDomain(response);
    }

    @Override
    public BankTransaction transactionDetails(UUID accountId, String transactionId, BankCustomerContext customer) {
        TransactionResponse response = client.transactionDetails(accountId, transactionId, customer).block();
        return mapper.transactionResponseToDomain(response);
    }
}
