package com.edubarg.personalbank.planning.infrastructure.adapter.output.db.mapper;

import com.edubarg.personalbank.planning.domain.model.BillingCycleStart;
import com.edubarg.personalbank.planning.domain.model.Budget;
import com.edubarg.personalbank.planning.domain.model.BudgetMonthlyOverride;
import com.edubarg.personalbank.planning.domain.model.Goal;
import com.edubarg.personalbank.planning.domain.model.Installment;
import com.edubarg.personalbank.planning.domain.model.RecurringExpense;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.BillingCycleStartEntity;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.BudgetEntity;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.BudgetMonthlyLimitEntity;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.GoalEntity;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.InstallmentEntity;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.RecurringExpenseEntity;
import java.time.Instant;
import java.util.List;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING, unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface PlanningEntityMapper {
    Budget budgetEntityToDomain(BudgetEntity entity);
    List<Budget> budgetEntityListToDomainList(List<BudgetEntity> entities);

    @Mapping(target = "createdAt", source = "createdAt")
    BudgetEntity budgetDomainToEntity(Budget domain, Instant createdAt);

    BudgetMonthlyOverride budgetMonthlyLimitEntityToDomain(BudgetMonthlyLimitEntity entity);
    List<BudgetMonthlyOverride> budgetMonthlyLimitEntityListToDomainList(List<BudgetMonthlyLimitEntity> entities);
    BudgetMonthlyLimitEntity budgetMonthlyOverrideDomainToEntity(BudgetMonthlyOverride domain);

    Goal goalEntityToDomain(GoalEntity entity);
    List<Goal> goalEntityListToDomainList(List<GoalEntity> entities);

    @Mapping(target = "createdAt", source = "createdAt")
    GoalEntity goalDomainToEntity(Goal domain, Instant createdAt);

    RecurringExpense recurringExpenseEntityToDomain(RecurringExpenseEntity entity);
    List<RecurringExpense> recurringExpenseEntityListToDomainList(List<RecurringExpenseEntity> entities);

    @Mapping(target = "createdAt", source = "createdAt")
    RecurringExpenseEntity recurringExpenseDomainToEntity(RecurringExpense domain, Instant createdAt);

    @Mapping(target = "monthlyAmount", ignore = true)
    @Mapping(target = "remainingAmount", ignore = true)
    Installment installmentEntityToDomain(InstallmentEntity entity);

    List<Installment> installmentEntityListToDomainList(List<InstallmentEntity> entities);

    @Mapping(target = "createdAt", source = "createdAt")
    InstallmentEntity installmentDomainToEntity(Installment domain, Instant createdAt);

    BillingCycleStart billingCycleStartEntityToDomain(BillingCycleStartEntity entity);
    List<BillingCycleStart> billingCycleStartEntityListToDomainList(List<BillingCycleStartEntity> entities);
    BillingCycleStartEntity billingCycleStartDomainToEntity(BillingCycleStart domain);
}
