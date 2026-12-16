package com.edubarg.personalbank.enablebanking.domain.model;

import java.time.LocalDate;

/** A single page query. Reuse filters unchanged when following a continuation key. */
public record BankTransactionQuery(LocalDate dateFrom, LocalDate dateTo, String continuationKey,
                                   String status, String strategy) {
    public static BankTransactionQuery firstPage() {
        return new BankTransactionQuery(null, null, null, null, null);
    }

    public BankTransactionQuery nextPage(String key) {
        return new BankTransactionQuery(dateFrom, dateTo, key, status, strategy);
    }
}
