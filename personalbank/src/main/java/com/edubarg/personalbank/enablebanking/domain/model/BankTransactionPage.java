package com.edubarg.personalbank.enablebanking.domain.model;

import java.util.List;

public record BankTransactionPage(
        List<BankTransaction> transactions,
        String continuationKey
) {
}
