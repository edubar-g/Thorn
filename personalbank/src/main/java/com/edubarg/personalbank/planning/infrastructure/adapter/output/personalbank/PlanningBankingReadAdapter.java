package com.edubarg.personalbank.planning.infrastructure.adapter.output.personalbank;

import com.edubarg.personalbank.personalbank.application.port.input.GetAccountsUseCase;
import com.edubarg.personalbank.personalbank.application.port.input.GetAllTransactionsUseCase;
import com.edubarg.personalbank.personalbank.domain.model.AccountSummary;
import com.edubarg.personalbank.personalbank.domain.model.Balance;
import com.edubarg.personalbank.personalbank.domain.model.ConnectedAccount;
import com.edubarg.personalbank.personalbank.domain.model.Transaction;
import com.edubarg.personalbank.personalbank.domain.model.TransactionPage;
import com.edubarg.personalbank.personalbank.domain.model.TransactionQuery;
import com.edubarg.personalbank.planning.application.port.output.PlanningBankingReadPort;
import com.edubarg.personalbank.planning.domain.model.ExpenseSnapshot;
import com.edubarg.personalbank.planning.domain.model.LinkedAccountSnapshot;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
@RequiredArgsConstructor
public class PlanningBankingReadAdapter implements PlanningBankingReadPort {
    private static final List<String> PREFERRED_BALANCE_TYPES = List.of("ITAV", "CLAV", "XPCD", "CLBD", "ITBD");

    private final GetAccountsUseCase getAccounts;
    private final GetAllTransactionsUseCase getAllTransactions;

    @Override
    public Map<UUID, LinkedAccountSnapshot> findConnectedAccounts() {
        Map<UUID, LinkedAccountSnapshot> result = new LinkedHashMap<>();
        for (AccountSummary summary : getAccounts.accounts()) {
            ConnectedAccount account = summary.account();
            if (Objects.isNull(account) || Objects.isNull(account.id())) {
                continue;
            }
            Balance primary = pickPrimaryBalance(summary.balances());
            BigDecimal balance = Objects.nonNull(primary) && Objects.nonNull(primary.money())
                    ? primary.money().amount()
                    : BigDecimal.ZERO;
            String currency = Objects.nonNull(primary) && Objects.nonNull(primary.money())
                    && StringUtils.hasText(primary.money().currency())
                    ? primary.money().currency()
                    : StringUtils.hasText(account.currency()) ? account.currency() : "EUR";
            result.put(account.id(), new LinkedAccountSnapshot(account.id(), buildAccountLabel(account), balance, currency));
        }
        return result;
    }

    @Override
    public List<ExpenseSnapshot> findExpenses(LocalDate dateFrom, LocalDate dateTo) {
        List<ExpenseSnapshot> expenses = new ArrayList<>();
        TransactionQuery query = new TransactionQuery(dateFrom, dateTo, null, null, null);
        TransactionPage page;
        do {
            page = getAllTransactions.transactions(query);
            for (Transaction tx : page.transactions()) {
                if (tx.internalTransfer()) {
                    continue;
                }
                BigDecimal signedAmount = signedAmount(tx);
                if (signedAmount.compareTo(BigDecimal.ZERO) < 0) {
                    expenses.add(new ExpenseSnapshot(transactionKey(tx), signedAmount.abs()));
                }
            }
            query = query.nextPage(page.continuationKey());
        } while (StringUtils.hasText(page.continuationKey()));
        return expenses;
    }

    @Override
    public Optional<BigDecimal> findIncomeAmount(String transactionKey, LocalDate date) {
        if (!StringUtils.hasText(transactionKey) || Objects.isNull(date)) {
            return Optional.empty();
        }
        String key = transactionKey.trim();
        TransactionQuery query = new TransactionQuery(date, date, null, null, null);
        TransactionPage page;
        do {
            page = getAllTransactions.transactions(query);
            for (Transaction tx : page.transactions()) {
                if (tx.internalTransfer()) {
                    continue;
                }
                if (key.equals(transactionKey(tx))) {
                    BigDecimal signedAmount = signedAmount(tx);
                    if (signedAmount.compareTo(BigDecimal.ZERO) > 0) {
                        return Optional.of(signedAmount);
                    }
                    return Optional.empty();
                }
            }
            query = query.nextPage(page.continuationKey());
        } while (StringUtils.hasText(page.continuationKey()));
        return Optional.empty();
    }

    private Balance pickPrimaryBalance(List<Balance> balances) {
        if (Objects.isNull(balances) || balances.isEmpty()) {
            return null;
        }
        for (String preferred : PREFERRED_BALANCE_TYPES) {
            for (Balance balance : balances) {
                if (preferred.equals(balance.type()) && Objects.nonNull(balance.money())) {
                    return balance;
                }
            }
        }
        return balances.stream().filter(balance -> Objects.nonNull(balance.money())).findFirst().orElse(balances.getFirst());
    }

    private String buildAccountLabel(ConnectedAccount account) {
        String name = StringUtils.hasText(account.displayName())
                ? account.displayName().trim()
                : StringUtils.hasText(account.bankName()) ? account.bankName().trim() : "Cuenta";
        if (StringUtils.hasText(account.iban())) {
            String clean = account.iban().replaceAll("\\s+", "");
            String tail = clean.length() > 4 ? clean.substring(clean.length() - 4) : clean;
            return name + " · •••• " + tail;
        }
        return name;
    }

    private BigDecimal signedAmount(Transaction tx) {
        if (Objects.isNull(tx.money()) || Objects.isNull(tx.money().amount())) {
            return BigDecimal.ZERO;
        }
        BigDecimal raw = tx.money().amount();
        if ("DBIT".equalsIgnoreCase(tx.creditDebitIndicator())) {
            return raw.abs().negate();
        }
        if ("CRDT".equalsIgnoreCase(tx.creditDebitIndicator())) {
            return raw.abs();
        }
        return raw;
    }

    private String transactionKey(Transaction tx) {
        if (StringUtils.hasText(tx.entryReference())) {
            return tx.entryReference().trim();
        }
        LocalDate date = Objects.nonNull(tx.bookingDate())
                ? tx.bookingDate()
                : Objects.nonNull(tx.transactionDate()) ? tx.transactionDate() : tx.valueDate();
        String title = StringUtils.hasText(tx.creditorName())
                ? tx.creditorName().trim()
                : Objects.nonNull(tx.remittanceInformation())
                        ? tx.remittanceInformation().stream().filter(StringUtils::hasText).map(String::trim).findFirst().orElse("Movimiento bancario")
                        : "Movimiento bancario";
        String amount = Objects.nonNull(tx.money()) && Objects.nonNull(tx.money().amount())
                ? tx.money().amount().stripTrailingZeros().toPlainString()
                : "0";
        String currency = Objects.nonNull(tx.money()) && StringUtils.hasText(tx.money().currency())
                ? tx.money().currency()
                : "";
        String indicator = Objects.nonNull(tx.creditDebitIndicator()) ? tx.creditDebitIndicator() : "";
        String balanceAfter = Objects.nonNull(tx.balanceAfterTransaction()) && Objects.nonNull(tx.balanceAfterTransaction().amount())
                ? tx.balanceAfterTransaction().amount().stripTrailingZeros().toPlainString()
                : "";
        return String.join("|", Objects.nonNull(date) ? date.toString() : "", title, amount, currency, indicator, balanceAfter);
    }
}
