package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record InstallmentResponse(
        UUID id,
        String name,
        String emoji,
        BigDecimal totalAmount,
        int totalInstallments,
        int paidInstallments,
        Integer billingDay,
        String currency,
        BigDecimal monthlyAmount,
        BigDecimal remainingAmount
) {
}
