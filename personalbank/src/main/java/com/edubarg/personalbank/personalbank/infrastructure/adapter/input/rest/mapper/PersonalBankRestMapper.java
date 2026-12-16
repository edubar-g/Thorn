package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.mapper;

import com.edubarg.personalbank.personalbank.domain.model.AccountSummary;
import com.edubarg.personalbank.personalbank.domain.model.AccountSyncQuota;
import com.edubarg.personalbank.personalbank.domain.model.Transaction;
import com.edubarg.personalbank.personalbank.domain.model.TransactionPage;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.AccountResponse;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.SyncQuotaResponse;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.TransactionResponse;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.TransactionPageResponse;
import com.edubarg.personalbank.personalbank.domain.model.ConnectionRequest;
import com.edubarg.personalbank.personalbank.domain.model.Authorization;
import com.edubarg.personalbank.personalbank.domain.model.Connection;
import com.edubarg.personalbank.personalbank.domain.model.ConnectedAccount;
import com.edubarg.personalbank.personalbank.domain.model.Balance;
import com.edubarg.personalbank.personalbank.domain.model.Money;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.ConnectionAuthorizationRequest;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.ConnectionAuthorizationResponse;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.ConnectionResponse;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.ConnectedAccountResponse;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.BalanceResponse;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.MoneyResponse;
import java.util.List;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING, unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface PersonalBankRestMapper {
    @Mapping(target = "id", source = "account.id")
    @Mapping(target = "sessionId", source = "account.sessionId")
    @Mapping(target = "bankName", source = "account.bankName")
    @Mapping(target = "displayName", source = "account.displayName")
    @Mapping(target = "bankCountry", source = "account.bankCountry")
    @Mapping(target = "iban", source = "account.iban")
    @Mapping(target = "holderName", source = "account.holderName")
    @Mapping(target = "description", source = "account.description")
    @Mapping(target = "currency", source = "account.currency")
    @Mapping(target = "accountType", source = "account.accountType")
    @Mapping(target = "validUntil", source = "account.validUntil")
    AccountResponse accountSummaryDomainToResponse(AccountSummary source);
    List<AccountResponse> accountSummaryDomainListToResponseList(List<AccountSummary> source);

    TransactionResponse transactionDomainToResponse(Transaction transaction);
    TransactionPageResponse transactionPageDomainToResponse(TransactionPage page);
    ConnectionRequest connectionAuthorizationRequestToDomain(ConnectionAuthorizationRequest request);
    ConnectionAuthorizationResponse authorizationDomainToResponse(Authorization authorization);
    ConnectionResponse connectionDomainToResponse(Connection connection);
    ConnectedAccountResponse connectedAccountDomainToResponse(ConnectedAccount account);
    BalanceResponse balanceDomainToResponse(Balance balance);
    MoneyResponse moneyDomainToResponse(Money money);
    SyncQuotaResponse syncQuotaDomainToResponse(AccountSyncQuota syncQuota);
}
