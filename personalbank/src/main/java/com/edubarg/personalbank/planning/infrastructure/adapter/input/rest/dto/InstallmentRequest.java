package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto;

import java.math.BigDecimal;

public record InstallmentRequest(
        String name,
        String emoji,
        BigDecimal totalAmount,
        int totalInstallments,
        int paidInstallments,
        Integer billingDay,
        String currency
) {
}
