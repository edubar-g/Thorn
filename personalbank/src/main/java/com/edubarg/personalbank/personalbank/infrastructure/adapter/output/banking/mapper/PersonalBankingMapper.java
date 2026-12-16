package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.banking.mapper;

import com.edubarg.personalbank.enablebanking.domain.model.AuthorizedBankSession;
import com.edubarg.personalbank.enablebanking.domain.model.BankAccount;
import com.edubarg.personalbank.enablebanking.domain.model.BankAuthorization;
import com.edubarg.personalbank.enablebanking.domain.model.BankAuthorizationRequest;
import com.edubarg.personalbank.enablebanking.domain.model.BankBalance;
import com.edubarg.personalbank.enablebanking.domain.model.BankTransaction;
import com.edubarg.personalbank.enablebanking.domain.model.BankTransactionPage;
import com.edubarg.personalbank.enablebanking.domain.model.BankTransactionQuery;
import com.edubarg.personalbank.personalbank.domain.model.*;
import java.util.List;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING, unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface PersonalBankingMapper {
    Authorization bankAuthorizationDomainToAuthorizationDomain(BankAuthorization source);
    BankAuthorizationRequest connectionRequestDomainToBankAuthorizationRequestDomain(ConnectionRequest source);
    @Mapping(target = "nextPage", ignore = true)
    BankTransactionQuery transactionQueryDomainToBankTransactionQueryDomain(TransactionQuery source);
    Balance bankBalanceDomainToBalanceDomain(BankBalance source);
    List<Balance> bankBalanceDomainListToBalanceDomainList(List<BankBalance> source);
    @Mapping(target = "accountName", ignore = true)
    @Mapping(target = "bankName", ignore = true)
    @Mapping(target = "internalTransfer", constant = "false")
    Transaction bankTransactionDomainToTransactionDomain(BankTransaction source);
    TransactionPage bankTransactionPageDomainToTransactionPageDomain(BankTransactionPage source);
    Money enableBankingMoneyDomainToPersonalBankMoneyDomain(com.edubarg.personalbank.enablebanking.domain.model.Money source);

    @Mapping(target = "sessionId", source = "id")
    @Mapping(target = "validUntil", source = "consent.validUntil")
    @Mapping(target = "accounts", source = "session")
    Connection authorizedBankSessionDomainToConnectionDomain(AuthorizedBankSession session);

    @Mapping(target = "id", source = "account.id")
    @Mapping(target = "sessionId", source = "session.id")
    @Mapping(target = "bankName", source = "session.bankName")
    @Mapping(target = "displayName", ignore = true)
    @Mapping(target = "bankCountry", source = "session.bankCountry")
    @Mapping(target = "validUntil", source = "session.consent.validUntil")
    ConnectedAccount bankAccountAndAuthorizedBankSessionDomainToConnectedAccountDomain(BankAccount account, AuthorizedBankSession session);

    default List<ConnectedAccount> authorizedBankSessionDomainToConnectedAccountDomainList(AuthorizedBankSession session) {
        return session.accounts().stream().map(account -> bankAccountAndAuthorizedBankSessionDomainToConnectedAccountDomain(account, session)).toList();
    }
}
