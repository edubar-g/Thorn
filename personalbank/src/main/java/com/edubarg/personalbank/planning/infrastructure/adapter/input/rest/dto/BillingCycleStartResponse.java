package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto;

import java.time.LocalDate;

public record BillingCycleStartResponse(
        String yearMonth,
        LocalDate startDate,
        String transactionKey) {
}
