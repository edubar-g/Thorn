package com.edubarg.personalbank.enablebanking.domain.model;

import java.time.LocalDate;
import java.util.List;

public record BankTransaction(
        String entryReference,
        String detailId,
        Money money,
        String creditDebitIndicator,
        String status,
        LocalDate bookingDate,
        LocalDate valueDate,
        LocalDate transactionDate,
        String creditorName,
        String creditorIban,
        String debtorName,
        String debtorIban,
        List<String> remittanceInformation,
        String referenceNumber,
        String merchantCategoryCode,
        Money balanceAfterTransaction,
        String note
) {
}
