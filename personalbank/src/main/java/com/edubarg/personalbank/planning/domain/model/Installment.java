package com.edubarg.personalbank.planning.domain.model;

import java.math.BigDecimal;
import java.util.UUID;

public record Installment(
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
