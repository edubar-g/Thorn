package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto;

import java.time.LocalDate;

public record BillingCycleStartRequest(
        String transactionKey,
        LocalDate startDate) {
}
