package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest;

import com.edubarg.personalbank.planning.application.port.input.ManageBillingCyclesUseCase;
import com.edubarg.personalbank.planning.application.port.input.ManageBudgetsUseCase;
import com.edubarg.personalbank.planning.application.port.input.ManageGoalsUseCase;
import com.edubarg.personalbank.planning.application.port.input.ManageInstallmentsUseCase;
import com.edubarg.personalbank.planning.application.port.input.ManageMonthlyLimitUseCase;
import com.edubarg.personalbank.planning.application.port.input.ManageRecurringExpensesUseCase;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.BillingCycleStartRequest;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.BillingCycleStartResponse;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.BudgetAssignmentRequest;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.BudgetRequest;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.BudgetResponse;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.GoalRequest;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.GoalResponse;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.InstallmentRequest;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.InstallmentResponse;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.MonthlyLimitResponse;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.RecurringExpenseRequest;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.RecurringExpenseResponse;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.TransactionShareRequest;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.mapper.PlanningRestMapper;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PlanningController {
    private final ManageBudgetsUseCase budgets;
    private final ManageBillingCyclesUseCase billingCycles;
    private final ManageGoalsUseCase goals;
    private final ManageRecurringExpensesUseCase recurringExpenses;
    private final ManageInstallmentsUseCase installments;
    private final ManageMonthlyLimitUseCase monthlyLimit;
    private final PlanningRestMapper mapper;

    @GetMapping("/budgets")
    public List<BudgetResponse> listBudgets(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo,
            @RequestParam(required = false) String month) {
        return mapper.budgetSummaryListToResponseList(budgets.list(dateFrom, dateTo, month));
    }

    @PostMapping("/budgets")
    @ResponseStatus(HttpStatus.CREATED)
    public BudgetResponse createBudget(
            @RequestBody BudgetRequest request,
            @RequestParam(required = false) String month) {
        return mapper.budgetDomainToResponse(budgets.create(mapper.budgetRequestToDomain(request), month));
    }

    @PutMapping("/budgets/{id}")
    public BudgetResponse updateBudget(
            @PathVariable UUID id,
            @RequestBody BudgetRequest request,
            @RequestParam(required = false) String month) {
        return mapper.budgetDomainToResponse(budgets.update(id, mapper.budgetRequestToDomain(request), month));
    }

    @DeleteMapping("/budgets/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteBudget(
            @PathVariable UUID id,
            @RequestParam(required = false) String month) {
        budgets.delete(id, month);
    }

    @GetMapping("/budgets/assignments")
    public Map<String, UUID> listBudgetAssignments() {
        return budgets.listAssignments();
    }

    @PutMapping("/budgets/assignments")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void assignBudget(@RequestBody BudgetAssignmentRequest request) {
        budgets.assignTransaction(request.transactionKey(), request.budgetId());
    }

    @GetMapping("/budgets/shares")
    public Map<String, BigDecimal> listTransactionShares() {
        return budgets.listTransactionShares();
    }

    @PutMapping("/budgets/shares")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void setTransactionShare(@RequestBody TransactionShareRequest request) {
        budgets.setTransactionShare(request.transactionKey(), request.amount());
    }

    @GetMapping("/goals")
    public List<GoalResponse> listGoals() {
        return mapper.goalSummaryListToResponseList(goals.list());
    }

    @PostMapping("/goals")
    @ResponseStatus(HttpStatus.CREATED)
    public GoalResponse createGoal(@RequestBody GoalRequest request) {
        return mapper.goalDomainToResponse(goals.create(mapper.goalRequestToDomain(request)));
    }

    @PutMapping("/goals/{id}")
    public GoalResponse updateGoal(@PathVariable UUID id, @RequestBody GoalRequest request) {
        return mapper.goalDomainToResponse(goals.update(id, mapper.goalRequestToDomain(request)));
    }

    @DeleteMapping("/goals/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteGoal(@PathVariable UUID id) {
        goals.delete(id);
    }

    @GetMapping("/recurring-expenses")
    public List<RecurringExpenseResponse> listRecurringExpenses() {
        return mapper.recurringExpenseDomainListToResponseList(recurringExpenses.list());
    }

    @PostMapping("/recurring-expenses")
    @ResponseStatus(HttpStatus.CREATED)
    public RecurringExpenseResponse createRecurringExpense(@RequestBody RecurringExpenseRequest request) {
        return mapper.recurringExpenseDomainToResponse(
                recurringExpenses.create(mapper.recurringExpenseRequestToDomain(request)));
    }

    @PutMapping("/recurring-expenses/{id}")
    public RecurringExpenseResponse updateRecurringExpense(
            @PathVariable UUID id, @RequestBody RecurringExpenseRequest request) {
        return mapper.recurringExpenseDomainToResponse(
                recurringExpenses.update(id, mapper.recurringExpenseRequestToDomain(request)));
    }

    @DeleteMapping("/recurring-expenses/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRecurringExpense(@PathVariable UUID id) {
        recurringExpenses.delete(id);
    }

    @GetMapping("/installments")
    public List<InstallmentResponse> listInstallments() {
        return mapper.installmentDomainListToResponseList(installments.list());
    }

    @PostMapping("/installments")
    @ResponseStatus(HttpStatus.CREATED)
    public InstallmentResponse createInstallment(@RequestBody InstallmentRequest request) {
        return mapper.installmentDomainToResponse(
                installments.create(mapper.installmentRequestToDomain(request)));
    }

    @PutMapping("/installments/{id}")
    public InstallmentResponse updateInstallment(
            @PathVariable UUID id, @RequestBody InstallmentRequest request) {
        return mapper.installmentDomainToResponse(
                installments.update(id, mapper.installmentRequestToDomain(request)));
    }

    @DeleteMapping("/installments/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteInstallment(@PathVariable UUID id) {
        installments.delete(id);
    }

    @GetMapping("/monthly-limit")
    public MonthlyLimitResponse getMonthlyLimit(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo,
            @RequestParam(required = false) String month) {
        return mapper.monthlyLimitSummaryToResponse(monthlyLimit.get(dateFrom, dateTo, month));
    }

    @GetMapping("/billing-cycles")
    public List<BillingCycleStartResponse> listBillingCycles() {
        return mapper.billingCycleStartListToResponseList(billingCycles.list());
    }

    @PutMapping("/billing-cycles")
    public BillingCycleStartResponse markBillingCycleStart(@RequestBody BillingCycleStartRequest request) {
        return mapper.billingCycleStartToResponse(
                billingCycles.mark(request.transactionKey(), request.startDate()));
    }

    @DeleteMapping("/billing-cycles/{yearMonth}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteBillingCycleStart(@PathVariable String yearMonth) {
        billingCycles.remove(yearMonth);
    }
}
