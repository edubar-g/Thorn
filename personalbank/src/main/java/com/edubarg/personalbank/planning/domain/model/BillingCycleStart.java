package com.edubarg.personalbank.planning.domain.model;

import java.time.LocalDate;

public record BillingCycleStart(
        String yearMonth,
        LocalDate startDate,
        String transactionKey) {
}
