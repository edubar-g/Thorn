package com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.mapper;

import com.edubarg.personalbank.planning.domain.model.BillingCycleStart;
import com.edubarg.personalbank.planning.domain.model.Budget;
import com.edubarg.personalbank.planning.domain.model.BudgetSummary;
import com.edubarg.personalbank.planning.domain.model.Goal;
import com.edubarg.personalbank.planning.domain.model.GoalSummary;
import com.edubarg.personalbank.planning.domain.model.Installment;
import com.edubarg.personalbank.planning.domain.model.MonthlyLimitSummary;
import com.edubarg.personalbank.planning.domain.model.RecurringExpense;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.BillingCycleStartResponse;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.BudgetRequest;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.BudgetResponse;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.GoalRequest;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.GoalResponse;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.InstallmentRequest;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.InstallmentResponse;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.MonthlyLimitResponse;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.RecurringExpenseRequest;
import com.edubarg.personalbank.planning.infrastructure.adapter.input.rest.dto.RecurringExpenseResponse;
import java.util.List;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING, unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface PlanningRestMapper {
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdMonth", ignore = true)
    Budget budgetRequestToDomain(BudgetRequest request);

    BudgetResponse budgetSummaryToResponse(BudgetSummary summary);
    List<BudgetResponse> budgetSummaryListToResponseList(List<BudgetSummary> summaries);

    @Mapping(target = "spentAmount", expression = "java(java.math.BigDecimal.ZERO)")
    BudgetResponse budgetDomainToResponse(Budget budget);

    @Mapping(target = "id", ignore = true)
    Goal goalRequestToDomain(GoalRequest request);

    GoalResponse goalSummaryToResponse(GoalSummary summary);
    List<GoalResponse> goalSummaryListToResponseList(List<GoalSummary> summaries);

    @Mapping(target = "effectiveCurrentAmount", source = "currentAmount")
    @Mapping(target = "linkedAccountLabel", ignore = true)
    GoalResponse goalDomainToResponse(Goal goal);

    @Mapping(target = "id", ignore = true)
    RecurringExpense recurringExpenseRequestToDomain(RecurringExpenseRequest request);

    RecurringExpenseResponse recurringExpenseDomainToResponse(RecurringExpense expense);
    List<RecurringExpenseResponse> recurringExpenseDomainListToResponseList(List<RecurringExpense> expenses);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "monthlyAmount", ignore = true)
    @Mapping(target = "remainingAmount", ignore = true)
    Installment installmentRequestToDomain(InstallmentRequest request);

    InstallmentResponse installmentDomainToResponse(Installment installment);
    List<InstallmentResponse> installmentDomainListToResponseList(List<Installment> installments);

    MonthlyLimitResponse monthlyLimitSummaryToResponse(MonthlyLimitSummary summary);

    BillingCycleStartResponse billingCycleStartToResponse(BillingCycleStart cycleStart);
    List<BillingCycleStartResponse> billingCycleStartListToResponseList(List<BillingCycleStart> cycleStarts);
}
