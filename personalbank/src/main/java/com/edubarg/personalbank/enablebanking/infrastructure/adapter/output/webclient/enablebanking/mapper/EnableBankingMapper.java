package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.mapper;

import com.edubarg.personalbank.enablebanking.domain.model.*;
import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto.*;
import java.util.List;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.NullValueMappingStrategy;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING,
        unmappedTargetPolicy = ReportingPolicy.ERROR,
        nullValueIterableMappingStrategy = NullValueMappingStrategy.RETURN_DEFAULT)
public interface EnableBankingMapper {
    @Mapping(target = "maximumConsentValiditySeconds", source = "maximumConsentValidity")
    @Mapping(target = "customerTypes", source = "psuTypes")
    @Mapping(target = "authenticationMethods", source = "authMethods")
    @Mapping(target = "requiredCustomerHeaders", source = "requiredPsuHeaders")
    Bank aspspDataResponseToDomain(ASPSPDataResponse value);

    @Mapping(target = "customerType", source = "psuType")
    @Mapping(target = "hidden", source = "hiddenMethod")
    BankAuthenticationMethod authMethodResponseToDomain(AuthMethodResponse value);
    BankCredential credentialResponseToDomain(CredentialResponse value);

    @Mapping(target = "id", source = "uid")
    @Mapping(target = "iban", source = "accountId.iban")
    @Mapping(target = "otherIdentification", source = "accountId.other.identification")
    @Mapping(target = "holderName", source = "name")
    @Mapping(target = "description", source = "details")
    @Mapping(target = "accountType", source = "cashAccountType")
    BankAccount accountResourceResponseToDomain(AccountResourceResponse value);

    @Mapping(target = "type", source = "balanceType")
    @Mapping(target = "money", source = "balanceAmount")
    @Mapping(target = "lastChangedAt", source = "lastChangeDateTime")
    @Mapping(target = "lastTransactionReference", source = "lastCommittedTransaction")
    BankBalance balanceResourceResponseToDomain(BalanceResourceResponse value);

    @Mapping(target = "money", source = "transactionAmount")
    @Mapping(target = "detailId", source = "transactionId")
    @Mapping(target = "creditorName", source = "creditor.name")
    @Mapping(target = "creditorIban", source = "creditorAccount.iban")
    @Mapping(target = "debtorName", source = "debtor.name")
    @Mapping(target = "debtorIban", source = "debtorAccount.iban")
    BankTransaction transactionResponseToDomain(TransactionResponse value);
    Money amountTypeResponseToDomain(AmountTypeResponse value);
    BankTransactionPage halTransactionsResponseToDomain(HalTransactionsResponse value);

    @Mapping(target = "extendedHistory", source = "transactionsExtendedHistory")
    BankConsent accessResponseToDomain(AccessResponse value);

    @Mapping(target = "id", source = "sessionId")
    @Mapping(target = "bankName", source = "aspsp.name")
    @Mapping(target = "bankCountry", source = "aspsp.country")
    @Mapping(target = "customerType", source = "psuType")
    @Mapping(target = "consent", source = "access")
    AuthorizedBankSession authorizeSessionResponseToDomain(AuthorizeSessionResponse value);

    @Mapping(target = "accountIds", source = "accounts")
    @Mapping(target = "accounts", source = "accountsData")
    @Mapping(target = "bankName", source = "aspsp.name")
    @Mapping(target = "bankCountry", source = "aspsp.country")
    @Mapping(target = "customerType", source = "psuType")
    @Mapping(target = "customerIdHash", source = "psuIdHash")
    @Mapping(target = "consent", source = "access")
    @Mapping(target = "createdAt", source = "created")
    @Mapping(target = "authorizedAt", source = "authorized")
    @Mapping(target = "closedAt", source = "closed")
    BankSession getSessionResponseToDomain(GetSessionResponse value);

    @Mapping(target = "id", source = "uid")
    BankSessionAccount sessionAccountResponseToDomain(SessionAccountResponse value);

    @Mapping(target = "customerIdHash", source = "psuIdHash")
    BankAuthorization startAuthorizationResponseToDomain(StartAuthorizationResponse value);

    @Mapping(target = "access", source = "value")
    @Mapping(target = "aspsp", source = "value")
    @Mapping(target = "psuType", source = "customerType")
    @Mapping(target = "authMethod", source = "authenticationMethod")
    @Mapping(target = "credentialsAutosubmit", ignore = true)
    @Mapping(target = "psuId", source = "customerId")
    StartAuthorizationRequest bankAuthorizationRequestDomainToStartAuthorizationRequest(BankAuthorizationRequest value);

    @Mapping(target = "accounts", ignore = true)
    @Mapping(target = "balances", constant = "true")
    @Mapping(target = "transactions", constant = "true")
    @Mapping(target = "transactionsExtendedHistory", source = "extendedHistory")
    AccessRequest bankAuthorizationRequestDomainToAccessRequest(BankAuthorizationRequest value);

    @Mapping(target = "name", source = "bankName")
    @Mapping(target = "country", source = "bankCountry")
    ASPSPRequest bankAuthorizationRequestDomainToASPSPRequest(BankAuthorizationRequest value);

    List<String> stringListToStringList(List<String> values);
    List<java.util.UUID> uuidListToUuidList(List<java.util.UUID> values);

    List<Bank> aspspDataResponseListToDomainList(List<ASPSPDataResponse> values);
    List<BankBalance> balanceResourceResponseListToDomainList(List<BalanceResourceResponse> values);
}
