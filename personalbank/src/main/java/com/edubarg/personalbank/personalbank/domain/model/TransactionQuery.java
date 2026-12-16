package com.edubarg.personalbank.personalbank.domain.model;

import java.time.LocalDate;

/** A single page query. Reuse filters unchanged when following a continuation key. */
public record TransactionQuery(LocalDate dateFrom, LocalDate dateTo, String continuationKey,
                                   String status, String strategy) {
    public static TransactionQuery firstPage() {
        return new TransactionQuery(null, null, null, null, null);
    }

    public TransactionQuery nextPage(String key) {
        return new TransactionQuery(dateFrom, dateTo, key, status, strategy);
    }
}
