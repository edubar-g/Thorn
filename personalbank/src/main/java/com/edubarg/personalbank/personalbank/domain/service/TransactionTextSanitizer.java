package com.edubarg.personalbank.personalbank.domain.service;

import com.edubarg.personalbank.personalbank.domain.model.Transaction;
import com.edubarg.personalbank.personalbank.domain.model.TransactionPage;
import java.util.List;
import java.util.Objects;
import java.util.regex.Pattern;

public final class TransactionTextSanitizer {
    private static final Pattern TXT_MARKER = Pattern.compile("(?i)(^|\\s+)(?:/TXT/\\s*)+");

    private TransactionTextSanitizer() {
    }

    public static String sanitizeText(String value) {
        if (Objects.isNull(value)) {
            return null;
        }
        String cleaned = TXT_MARKER.matcher(value).replaceAll("$1").trim();
        return cleaned.isEmpty() ? null : cleaned;
    }

    public static List<String> sanitizeLines(List<String> lines) {
        if (Objects.isNull(lines) || lines.isEmpty()) {
            return lines;
        }
        return lines.stream()
                .map(TransactionTextSanitizer::sanitizeText)
                .filter(Objects::nonNull)
                .toList();
    }

    public static Transaction sanitize(Transaction tx) {
        if (Objects.isNull(tx)) {
            return null;
        }
        return new Transaction(
                tx.entryReference(),
                tx.detailId(),
                tx.money(),
                tx.creditDebitIndicator(),
                tx.status(),
                tx.bookingDate(),
                tx.valueDate(),
                tx.transactionDate(),
                sanitizeText(tx.creditorName()),
                tx.creditorIban(),
                sanitizeText(tx.debtorName()),
                tx.debtorIban(),
                sanitizeLines(tx.remittanceInformation()),
                tx.referenceNumber(),
                tx.merchantCategoryCode(),
                tx.balanceAfterTransaction(),
                sanitizeText(tx.note()),
                tx.accountName(),
                tx.bankName(),
                tx.internalTransfer());
    }

    public static TransactionPage sanitize(TransactionPage page) {
        if (Objects.isNull(page) || Objects.isNull(page.transactions()) || page.transactions().isEmpty()) {
            return page;
        }
        List<Transaction> sanitized = page.transactions().stream()
                .map(TransactionTextSanitizer::sanitize)
                .toList();
        return new TransactionPage(sanitized, page.continuationKey());
    }
}
