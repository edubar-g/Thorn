package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto;

import java.util.UUID;

public record BudgetAssignmentRequest(
        String transactionKey,
        UUID budgetId
) {
}
