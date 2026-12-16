package com.edubarg.personalbank.personalbank.domain.model;

import java.time.LocalDate;
import java.util.List;

public record Transaction(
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
        String note,
        String accountName,
        String bankName,
        boolean internalTransfer
) {
}
