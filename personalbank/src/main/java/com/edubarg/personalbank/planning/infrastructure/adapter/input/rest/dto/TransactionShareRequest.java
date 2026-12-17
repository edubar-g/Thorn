package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto;

import java.math.BigDecimal;

public record TransactionShareRequest(
        String transactionKey,
        BigDecimal amount) {
}
