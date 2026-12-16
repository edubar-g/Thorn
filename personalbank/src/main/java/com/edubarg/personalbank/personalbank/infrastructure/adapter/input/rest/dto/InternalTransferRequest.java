package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto;

public record InternalTransferRequest(
        String transactionKey,
        boolean internalTransfer) {
}
