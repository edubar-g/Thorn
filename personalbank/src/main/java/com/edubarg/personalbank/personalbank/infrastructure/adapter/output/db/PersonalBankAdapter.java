package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db;

import com.edubarg.personalbank.personalbank.application.port.output.PersonalBankPort;
import com.edubarg.personalbank.personalbank.domain.model.*;
import com.edubarg.personalbank.personalbank.domain.service.TransactionTextSanitizer;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.mapper.PersonalBankEntityMapper;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.*;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.InternalTransferMarkEntity;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.PersonalBankEntity;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.TransactionEntity;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Repository
@RequiredArgsConstructor
public class PersonalBankAdapter implements PersonalBankPort {
    private final PersonalBankRepository personalBankRepository;
    private final BalanceRepository balanceRepository;
    private final TransactionRepository transactionRepository;
    private final AccountSyncQuotaRepository syncQuotaRepository;
    private final InternalTransferMarkRepository internalTransferMarkRepository;
    private final PersonalBankEntityMapper mapper;
    @Value("${personal-bank.transactions-page-size}")
    private int transactionsPageSize;

    @Override
    @Transactional
    public void saveAccounts(List<ConnectedAccount> accounts) {
        List<String> hashes = accounts.stream()
                .map(ConnectedAccount::identificationHash)
                .toList();
        Map<String, String> existingDisplayNames = personalBankRepository.findAllById(hashes).stream()
                .filter(entity -> entity.getDisplayName() != null)
                .collect(Collectors.toMap(PersonalBankEntity::getIdentificationHash, PersonalBankEntity::getDisplayName));

        List<PersonalBankEntity> entities = mapper.connectedAccountDomainListToEntityList(accounts);
        for (PersonalBankEntity entity : entities) {
            if (entity.getDisplayName() == null) {
                entity.setDisplayName(existingDisplayNames.get(entity.getIdentificationHash()));
            }
        }
        personalBankRepository.saveAll(entities);
    }

    @Override
    @Transactional
    public void updateDisplayName(UUID accountId, String displayName) {
        PersonalBankEntity entity = personalBankRepository.findByIdIs(accountId).orElseThrow();
        entity.setDisplayName(displayName);
        personalBankRepository.save(entity);
    }

    @Override
    public List<ConnectedAccount> findAccounts() {
        return mapper.personalBankEntityListToDomainList(personalBankRepository.findAll());
    }

    @Override
    public ConnectedAccount findAccount(UUID accountId) {
        return mapper.personalBankEntityToDomain(personalBankRepository.findByIdIs(accountId).orElseThrow());
    }

    @Override
    @Transactional
    public void saveAccountData(String identificationHash, List<Balance> balances, List<Transaction> transactions) {
        balanceRepository.deleteByAccountIdentificationHash(identificationHash);
        transactionRepository.deleteByAccountIdentificationHash(identificationHash);
        balanceRepository.saveAll(balances.stream()
                .map(balance -> mapper.balanceDomainToEntity(balance, identificationHash)).toList());
        transactionRepository.saveAll(transactions.stream()
                .map(transaction -> mapper.transactionDomainToEntity(transaction, identificationHash)).toList());
    }

    @Override
    public List<Balance> findBalances(String identificationHash) {
        return mapper.balanceEntityListToDomainList(balanceRepository.findByAccountIdentificationHashOrderByIdAsc(identificationHash));
    }

    @Override
    public Optional<AccountSyncQuota> findSyncQuota(String identificationHash) {
        return syncQuotaRepository.findById(identificationHash).map(mapper::syncQuotaEntityToDomain);
    }

    @Override
    public void saveSyncQuota(String identificationHash, AccountSyncQuota quota) {
        syncQuotaRepository.save(mapper.syncQuotaDomainToEntity(quota, identificationHash));
    }

    @Override
    @Transactional(readOnly = true)
    public TransactionPage findTransactions(UUID accountId, TransactionQuery query) {
        ConnectedAccount account = findAccount(accountId);
        int pageNumber = StringUtils.hasText(query.continuationKey()) ? Integer.parseInt(query.continuationKey()) : 0;
        Page<TransactionEntity> page = transactionRepository.findTransactions(account.identificationHash(),
                query.dateFrom(), query.dateTo(), query.status(), PageRequest.of(pageNumber, transactionsPageSize));
        String nextPage = page.hasNext() ? Integer.toString(pageNumber + 1) : null;
        String accountName = StringUtils.hasText(account.displayName()) ? account.displayName() : account.bankName();
        Set<String> markedKeys = findMarkedInternalTransferKeys();
        List<Transaction> items = page.getContent().stream()
                .map(entity -> mapper.transactionEntityToDomain(
                        entity,
                        accountName,
                        account.bankName(),
                        markedKeys.contains(resolveTransactionKey(entity))))
                .toList();
        return new TransactionPage(items, nextPage);
    }

    @Override
    @Transactional(readOnly = true)
    public TransactionPage findAllTransactions(TransactionQuery query) {
        int pageNumber = StringUtils.hasText(query.continuationKey()) ? Integer.parseInt(query.continuationKey()) : 0;
        Page<TransactionEntity> page = transactionRepository.findAllTransactions(query.dateFrom(), query.dateTo(),
                query.status(), PageRequest.of(pageNumber, transactionsPageSize));
        String nextPage = page.hasNext() ? Integer.toString(pageNumber + 1) : null;
        List<PersonalBankEntity> allAccounts = personalBankRepository.findAll();
        Map<String, PersonalBankEntity> accountsByHash = allAccounts.stream()
                .collect(Collectors.toMap(PersonalBankEntity::getIdentificationHash, entity -> entity));
        Set<String> markedKeys = findMarkedInternalTransferKeys();
        List<Transaction> items = page.getContent().stream()
                .map(entity -> {
                    PersonalBankEntity account = accountsByHash.get(entity.getAccountIdentificationHash());
                    String bankName = account != null ? account.getBankName() : null;
                    String accountName = account != null && StringUtils.hasText(account.getDisplayName())
                            ? account.getDisplayName()
                            : bankName;
                    boolean internalTransfer = markedKeys.contains(resolveTransactionKey(entity));
                    return mapper.transactionEntityToDomain(entity, accountName, bankName, internalTransfer);
                })
                .toList();
        return new TransactionPage(items, nextPage);
    }

    @Override
    @Transactional
    public void markInternalTransfer(String transactionKey) {
        internalTransferMarkRepository.save(InternalTransferMarkEntity.builder()
                .transactionKey(transactionKey)
                .build());
    }

    @Override
    @Transactional
    public void unmarkInternalTransfer(String transactionKey) {
        internalTransferMarkRepository.deleteById(transactionKey);
    }

    private Set<String> findMarkedInternalTransferKeys() {
        return internalTransferMarkRepository.findAll().stream()
                .map(InternalTransferMarkEntity::getTransactionKey)
                .collect(Collectors.toSet());
    }

    private static String resolveTransactionKey(TransactionEntity entity) {
        if (StringUtils.hasText(entity.getEntryReference())) {
            return entity.getEntryReference().trim();
        }
        LocalDate date = Objects.nonNull(entity.getBookingDate())
                ? entity.getBookingDate()
                : Objects.nonNull(entity.getTransactionDate()) ? entity.getTransactionDate() : entity.getValueDate();
        String sanitizedCreditor = TransactionTextSanitizer.sanitizeText(entity.getCreditorName());
        List<String> sanitizedRemittance = TransactionTextSanitizer.sanitizeLines(entity.getRemittanceInformation());
        String title = StringUtils.hasText(sanitizedCreditor)
                ? sanitizedCreditor
                : Objects.nonNull(sanitizedRemittance)
                        ? sanitizedRemittance.stream().filter(StringUtils::hasText).findFirst().orElse("Movimiento bancario")
                        : "Movimiento bancario";
        String amount = Objects.nonNull(entity.getMoney()) && Objects.nonNull(entity.getMoney().getAmount())
                ? entity.getMoney().getAmount().stripTrailingZeros().toPlainString()
                : "0";
        String currency = Objects.nonNull(entity.getMoney()) && StringUtils.hasText(entity.getMoney().getCurrency())
                ? entity.getMoney().getCurrency()
                : "";
        String indicator = Objects.nonNull(entity.getCreditDebitIndicator()) ? entity.getCreditDebitIndicator() : "";
        String balanceAfter = Objects.nonNull(entity.getBalanceAfterTransaction())
                && Objects.nonNull(entity.getBalanceAfterTransaction().getAmount())
                ? entity.getBalanceAfterTransaction().getAmount().stripTrailingZeros().toPlainString()
                : "";
        return String.join("|", Objects.nonNull(date) ? date.toString() : "", title, amount, currency, indicator, balanceAfter);
    }
}
