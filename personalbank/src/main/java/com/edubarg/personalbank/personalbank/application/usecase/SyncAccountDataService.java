package com.edubarg.personalbank.personalbank.application.usecase;

import com.edubarg.personalbank.personalbank.application.port.input.SyncAccountDataUseCase;
import com.edubarg.personalbank.personalbank.application.port.output.ConnectedBankingPort;
import com.edubarg.personalbank.personalbank.application.port.output.PersonalBankPort;
import com.edubarg.personalbank.personalbank.domain.model.*;
import com.edubarg.personalbank.personalbank.domain.service.TransactionTextSanitizer;
import java.time.Clock;
import java.time.Instant;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.reactive.function.client.WebClientResponseException;

@Service
@RequiredArgsConstructor
public class SyncAccountDataService implements SyncAccountDataUseCase {
    private final ConnectedBankingPort banking;
    private final PersonalBankPort accounts;
    private final Clock clock;

    @Override
    public void synchronize(UUID accountId) {
        ConnectedAccount account = accounts.findAccount(accountId);
        AccountSyncQuota currentQuota = accounts.findSyncQuota(account.identificationHash())
                .orElseGet(AccountSyncQuota::initial);
        try {
            List<Balance> balances = banking.balances(accountId);
            List<Transaction> transactions = new ArrayList<>();
            TransactionQuery query = TransactionQuery.firstPage();
            TransactionPage page;
            do {
                page = banking.transactions(accountId, query);
                transactions.addAll(page.transactions());
                query = query.nextPage(page.continuationKey());
            } while (StringUtils.hasText(page.continuationKey()));
            List<Transaction> sanitizedTransactions = transactions.stream()
                    .map(TransactionTextSanitizer::sanitize)
                    .toList();
            accounts.saveAccountData(account.identificationHash(), balances, sanitizedTransactions);
            accounts.saveSyncQuota(
                    account.identificationHash(),
                    AccountSyncQuota.recordSync(currentQuota, clock.instant()));
        } catch (WebClientResponseException ex) {
            if (ex.getStatusCode().value() == 429) {
                Instant now = clock.instant();
                Instant retryAfter = parseRetryAfter(ex.getHeaders().getFirst(HttpHeaders.RETRY_AFTER), now);
                accounts.saveSyncQuota(
                        account.identificationHash(),
                        AccountSyncQuota.markExhausted(currentQuota, now, retryAfter));
            }
            throw ex;
        }
    }

    private static Instant parseRetryAfter(String headerValue, Instant now) {
        if (!StringUtils.hasText(headerValue)) {
            return null;
        }
        String trimmed = headerValue.trim();
        try {
            long seconds = Long.parseLong(trimmed);
            return seconds > 0 ? now.plusSeconds(seconds) : null;
        } catch (NumberFormatException ignored) {
            try {
                return ZonedDateTime.parse(trimmed, DateTimeFormatter.RFC_1123_DATE_TIME).toInstant();
            } catch (DateTimeParseException ignoredDate) {
                return null;
            }
        }
    }
}
