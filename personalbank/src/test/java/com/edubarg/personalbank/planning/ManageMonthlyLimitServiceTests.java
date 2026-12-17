package com.edubarg.personalbank.planning;

import com.edubarg.personalbank.planning.application.port.input.ManageBudgetsUseCase;
import com.edubarg.personalbank.planning.application.usecase.ManageMonthlyLimitService;
import com.edubarg.personalbank.planning.domain.model.BudgetSummary;
import com.edubarg.personalbank.planning.domain.model.MonthlyLimitSummary;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ManageMonthlyLimitServiceTests {

    @Test
    void computesRemainingFromAssignedBudgetExpensesOnly() {
        ManageBudgetsUseCase budgets = mock(ManageBudgetsUseCase.class);
        LocalDate from = LocalDate.of(2026, 12, 1);
        LocalDate to = LocalDate.of(2026, 12, 31);
        when(budgets.list(from, to, "2026-12")).thenReturn(List.of(
                new BudgetSummary(UUID.randomUUID(), "Vivienda", "home",
                        new BigDecimal("500.00"), new BigDecimal("120.50"), "EUR"),
                new BudgetSummary(UUID.randomUUID(), "Alimentación", "utensils",
                        new BigDecimal("350.00"), new BigDecimal("49.50"), "EUR")));

        ManageMonthlyLimitService service = new ManageMonthlyLimitService(budgets);
        MonthlyLimitSummary summary = service.get(from, to, "2026-12");

        assertEquals(new BigDecimal("850.00"), summary.limitAmount());
        assertEquals(new BigDecimal("170.00"), summary.spentAmount());
        assertEquals(new BigDecimal("680.00"), summary.remainingAmount());
        assertEquals("EUR", summary.currency());
    }

    @Test
    void returnsNullLimitAndZeroSpentWhenNoActiveBudgetsExist() {
        ManageBudgetsUseCase budgets = mock(ManageBudgetsUseCase.class);
        LocalDate from = LocalDate.of(2026, 12, 1);
        LocalDate to = LocalDate.of(2026, 12, 31);
        when(budgets.list(from, to, "2026-12")).thenReturn(List.of());

        ManageMonthlyLimitService service = new ManageMonthlyLimitService(budgets);
        MonthlyLimitSummary summary = service.get(from, to, "2026-12");

        assertNull(summary.limitAmount());
        assertEquals(BigDecimal.ZERO, summary.spentAmount());
        assertNull(summary.remainingAmount());
        assertEquals("EUR", summary.currency());
    }
}
