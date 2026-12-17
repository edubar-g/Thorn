package com.edubarg.personalbank.planning;

import com.edubarg.personalbank.planning.application.port.output.BudgetPort;
import com.edubarg.personalbank.planning.application.port.output.PlanningBankingReadPort;
import com.edubarg.personalbank.planning.application.usecase.ManageBudgetsService;
import com.edubarg.personalbank.planning.domain.model.Budget;
import com.edubarg.personalbank.planning.domain.model.BudgetSummary;
import com.edubarg.personalbank.planning.domain.model.ExpenseSnapshot;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ManageBudgetsShareTests {

    @Test
    void budgetSpentUsesTransactionShareWhenSet() {
        BudgetPort budgets = mock(BudgetPort.class);
        PlanningBankingReadPort banking = mock(PlanningBankingReadPort.class);
        UUID ocioId = UUID.randomUUID();
        LocalDate from = LocalDate.of(2026, 12, 1);
        LocalDate to = LocalDate.of(2026, 12, 31);

        when(budgets.findAll()).thenReturn(List.of(
                new Budget(ocioId, "Ocio", "sparkles", new BigDecimal("200.00"), "EUR", "2026-12")));
        when(budgets.findAllMonthlyOverrides()).thenReturn(List.of());
        when(budgets.findAllAssignments()).thenReturn(Map.of("tx-dinner", ocioId, "tx-cinema", ocioId));
        when(budgets.findAllTransactionShares()).thenReturn(Map.of("tx-dinner", new BigDecimal("30.00")));
        when(banking.findExpenses(from, to)).thenReturn(List.of(
                new ExpenseSnapshot("tx-dinner", new BigDecimal("90.00")),
                new ExpenseSnapshot("tx-cinema", new BigDecimal("12.00"))));

        ManageBudgetsService service = new ManageBudgetsService(budgets, banking);
        List<BudgetSummary> summaries = service.list(from, to, "2026-12");

        assertEquals(1, summaries.size());
        assertEquals(new BigDecimal("42.00"), summaries.getFirst().spentAmount());
    }

    @Test
    void setTransactionShareSavesClearsAndValidates() {
        BudgetPort budgets = mock(BudgetPort.class);
        PlanningBankingReadPort banking = mock(PlanningBankingReadPort.class);
        ManageBudgetsService service = new ManageBudgetsService(budgets, banking);

        service.setTransactionShare(" tx-dinner ", new BigDecimal("30.00"));
        verify(budgets).saveTransactionShare("tx-dinner", new BigDecimal("30.00"));

        service.setTransactionShare("tx-dinner", null);
        verify(budgets).deleteTransactionShare("tx-dinner");

        assertThrows(ResponseStatusException.class, () -> service.setTransactionShare(" ", new BigDecimal("10")));
        assertThrows(ResponseStatusException.class, () -> service.setTransactionShare("tx-dinner", new BigDecimal("-1")));
    }
}
