package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.banking;

import com.edubarg.personalbank.enablebanking.application.port.input.StartBankAuthorizationUseCase;
import com.edubarg.personalbank.enablebanking.application.port.input.AuthorizeBankSessionUseCase;
import com.edubarg.personalbank.enablebanking.application.port.input.GetBankBalancesUseCase;
import com.edubarg.personalbank.enablebanking.application.port.input.GetBankTransactionsUseCase;
import com.edubarg.personalbank.personalbank.application.port.output.ConnectedBankingPort;
import com.edubarg.personalbank.personalbank.domain.model.*;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.banking.mapper.PersonalBankingMapper;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ConnectedBankingAdapter implements ConnectedBankingPort {
    private final StartBankAuthorizationUseCase startAuthorization;
    private final AuthorizeBankSessionUseCase authorizeSession;
    private final GetBankBalancesUseCase getBalances;
    private final GetBankTransactionsUseCase getTransactions;
    private final PersonalBankingMapper mapper;

    @Override
    public Authorization startAuthorization(ConnectionRequest request) {
        return mapper.bankAuthorizationDomainToAuthorizationDomain(startAuthorization.startAuthorization(mapper.connectionRequestDomainToBankAuthorizationRequestDomain(request)));
    }

    @Override
    public Connection connect(String code) {
        return mapper.authorizedBankSessionDomainToConnectionDomain(authorizeSession.authorizeSession(code));
    }

    @Override
    public List<Balance> balances(UUID accountId) {
        return mapper.bankBalanceDomainListToBalanceDomainList(getBalances.balances(accountId));
    }

    @Override
    public TransactionPage transactions(UUID accountId, TransactionQuery query) {
        return mapper.bankTransactionPageDomainToTransactionPageDomain(getTransactions.transactions(accountId, mapper.transactionQueryDomainToBankTransactionQueryDomain(query)));
    }
}
