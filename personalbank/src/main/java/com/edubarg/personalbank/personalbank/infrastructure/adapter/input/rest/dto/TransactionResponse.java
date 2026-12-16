package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto;


import java.time.LocalDate;
import java.util.List;

public record TransactionResponse(
        String entryReference,
        MoneyResponse money,
        String creditDebitIndicator,
        String status,
        LocalDate bookingDate,
        LocalDate valueDate,
        LocalDate transactionDate,
        String creditorName,
        List<String> remittanceInformation,
        MoneyResponse balanceAfterTransaction,
        String accountName,
        String bankName,
        boolean internalTransfer
) {
}
