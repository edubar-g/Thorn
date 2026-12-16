package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.mapper;

import com.edubarg.personalbank.personalbank.domain.model.*;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.*;
import java.util.List;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING, unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface PersonalBankEntityMapper {
    PersonalBankEntity connectedAccountDomainToEntity(ConnectedAccount account);
    ConnectedAccount personalBankEntityToDomain(PersonalBankEntity entity);
    List<PersonalBankEntity> connectedAccountDomainListToEntityList(List<ConnectedAccount> accounts);
    List<ConnectedAccount> personalBankEntityListToDomainList(List<PersonalBankEntity> entities);
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "accountIdentificationHash", source = "identificationHash")
    BalanceEntity balanceDomainToEntity(Balance balance, String identificationHash);
    Balance balanceEntityToDomain(BalanceEntity entity);
    List<Balance> balanceEntityListToDomainList(List<BalanceEntity> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "accountIdentificationHash", source = "identificationHash")
    TransactionEntity transactionDomainToEntity(Transaction transaction, String identificationHash);
    Transaction transactionEntityToDomain(TransactionEntity entity, String accountName, String bankName, boolean internalTransfer);
    MoneyEntity moneyDomainToEntity(Money money);
    Money moneyEntityToDomain(MoneyEntity entity);

    @Mapping(target = "accountIdentificationHash", source = "identificationHash")
    AccountSyncQuotaEntity syncQuotaDomainToEntity(AccountSyncQuota quota, String identificationHash);
    AccountSyncQuota syncQuotaEntityToDomain(AccountSyncQuotaEntity entity);
}
