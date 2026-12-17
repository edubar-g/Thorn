package com.edubarg.personalbank.planning.application.usecase;

import com.edubarg.personalbank.planning.application.port.input.ManageBudgetsUseCase;
import com.edubarg.personalbank.planning.application.port.output.BudgetPort;
import com.edubarg.personalbank.planning.application.port.output.PlanningBankingReadPort;
import com.edubarg.personalbank.planning.domain.model.Budget;
import com.edubarg.personalbank.planning.domain.model.BudgetMonthlyOverride;
import com.edubarg.personalbank.planning.domain.model.BudgetSummary;
import com.edubarg.personalbank.planning.domain.model.ExpenseSnapshot;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class ManageBudgetsService implements ManageBudgetsUseCase {
    private final BudgetPort budgets;
    private final PlanningBankingReadPort banking;

    @Override
    public List<BudgetSummary> list(LocalDate dateFrom, LocalDate dateTo, String rawMonth) {
        List<Budget> storedBudgets = budgets.findAll();
        if (storedBudgets.isEmpty()) {
            return List.of();
        }

        String targetMonth = resolveTargetMonth(dateFrom, dateTo, rawMonth);
        Map<UUID, List<BudgetMonthlyOverride>> overridesByBudget = groupOverrides(budgets.findAllMonthlyOverrides());
        Map<String, UUID> assignments = budgets.findAllAssignments();
        Map<UUID, BigDecimal> spentByBudget = new HashMap<>();

        if (!assignments.isEmpty()) {
            Map<String, BigDecimal> shares = budgets.findAllTransactionShares();
            List<ExpenseSnapshot> expenses = banking.findExpenses(dateFrom, dateTo);
            for (ExpenseSnapshot expense : expenses) {
                UUID budgetId = assignments.get(expense.transactionKey());
                if (Objects.nonNull(budgetId)) {
                    BigDecimal effectiveAmount = shares.getOrDefault(
                            expense.transactionKey(),
                            expense.amount().abs());
                    spentByBudget.merge(budgetId, effectiveAmount.abs(), BigDecimal::add);
                }
            }
        }

        List<BudgetSummary> result = new ArrayList<>();
        for (Budget budget : storedBudgets) {
            EffectiveBudgetState effective = resolveEffectiveState(
                    budget,
                    overridesByBudget.getOrDefault(budget.id(), List.of()),
                    targetMonth);
            if (!effective.active()) {
                continue;
            }
            result.add(new BudgetSummary(
                    budget.id(),
                    budget.name(),
                    budget.emoji(),
                    effective.limitAmount(),
                    spentByBudget.getOrDefault(budget.id(), BigDecimal.ZERO),
                    budget.currency()));
        }
        return result;
    }

    @Override
    public Budget create(Budget budget, String rawMonth) {
        String month = normalizeMonth(rawMonth);
        Budget normalized = normalize(UUID.randomUUID(), budget, month);
        Budget saved = budgets.save(normalized);
        if (Objects.nonNull(month)) {
            budgets.saveMonthlyOverride(new BudgetMonthlyOverride(saved.id(), month, saved.limitAmount(), true));
        }
        return saved;
    }

    @Override
    public Budget update(UUID id, Budget budget, String rawMonth) {
        Budget existing = budgets.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Budget not found: " + id));
        String month = normalizeMonth(rawMonth);
        Budget normalized = normalize(id, budget, existing.createdMonth());

        if (Objects.isNull(month)) {
            return budgets.save(normalized);
        }

        String createdMonth = existing.createdMonth();
        if (Objects.nonNull(createdMonth) && month.compareTo(createdMonth) < 0) {
            createdMonth = month;
        }

        // Preserve existing base limitAmount so earlier months remain intact
        budgets.save(new Budget(
                id,
                normalized.name(),
                normalized.emoji(),
                existing.limitAmount(),
                normalized.currency(),
                createdMonth));
        budgets.saveMonthlyOverride(new BudgetMonthlyOverride(id, month, normalized.limitAmount(), true));

        return new Budget(
                id,
                normalized.name(),
                normalized.emoji(),
                normalized.limitAmount(),
                normalized.currency(),
                createdMonth);
    }

    @Override
    public void delete(UUID id, String rawMonth) {
        Budget existing = budgets.findById(id).orElse(null);
        if (Objects.isNull(existing)) {
            return;
        }
        String month = normalizeMonth(rawMonth);
        if (Objects.nonNull(month)) {
            boolean existedBefore = Objects.isNull(existing.createdMonth())
                    || existing.createdMonth().compareTo(month) < 0;
            if (existedBefore) {
                List<BudgetMonthlyOverride> overrides = budgets.findMonthlyOverridesByBudget(id);
                EffectiveBudgetState currentState = resolveEffectiveState(existing, overrides, month);
                budgets.saveMonthlyOverride(new BudgetMonthlyOverride(id, month, currentState.limitAmount(), false));
                return;
            }
        }
        budgets.deleteAssignmentsByBudget(id);
        budgets.deleteMonthlyOverridesByBudget(id);
        budgets.delete(id);
    }

    @Override
    public Map<String, UUID> listAssignments() {
        return budgets.findAllAssignments();
    }

    @Override
    public void assignTransaction(String transactionKey, UUID budgetId) {
        if (!StringUtils.hasText(transactionKey)) {
            throw new IllegalArgumentException("transactionKey is required");
        }
        String key = transactionKey.trim();
        if (Objects.isNull(budgetId)) {
            budgets.deleteAssignment(key);
            return;
        }
        if (!budgets.exists(budgetId)) {
            throw new NoSuchElementException("Budget not found: " + budgetId);
        }
        budgets.saveAssignment(key, budgetId);
    }

    @Override
    public Map<String, BigDecimal> listTransactionShares() {
        return budgets.findAllTransactionShares();
    }

    @Override
    public void setTransactionShare(String transactionKey, BigDecimal amount) {
        if (!StringUtils.hasText(transactionKey)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "transactionKey is required");
        }
        String key = transactionKey.trim();
        if (Objects.isNull(amount)) {
            budgets.deleteTransactionShare(key);
            return;
        }
        if (amount.compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Share amount must be zero or positive");
        }
        budgets.saveTransactionShare(key, amount);
    }

    private Budget normalize(UUID id, Budget budget, String createdMonth) {
        String name = Objects.isNull(budget.name()) ? "" : budget.name().trim();
        if (!StringUtils.hasText(name)) {
            throw new IllegalArgumentException("Budget name is required");
        }
        if (Objects.isNull(budget.limitAmount()) || budget.limitAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Budget limitAmount must be positive");
        }
        String emoji = StringUtils.hasText(budget.emoji()) ? budget.emoji().trim() : "💰";
        String currency = StringUtils.hasText(budget.currency()) ? budget.currency().trim().toUpperCase() : "EUR";
        return new Budget(id, name, emoji, budget.limitAmount(), currency, createdMonth);
    }

    private static String resolveTargetMonth(LocalDate dateFrom, LocalDate dateTo, String rawMonth) {
        String explicit = normalizeMonth(rawMonth);
        if (Objects.nonNull(explicit)) {
            return explicit;
        }
        if (Objects.nonNull(dateTo)) {
            return YearMonth.from(dateTo).toString();
        }
        if (Objects.nonNull(dateFrom)) {
            return YearMonth.from(dateFrom).toString();
        }
        return null;
    }

    private static String normalizeMonth(String rawMonth) {
        if (!StringUtils.hasText(rawMonth)) {
            return null;
        }
        try {
            return YearMonth.parse(rawMonth.trim()).toString();
        } catch (DateTimeParseException ex) {
            throw new IllegalArgumentException("Invalid month format, expected YYYY-MM: " + rawMonth, ex);
        }
    }

    private static Map<UUID, List<BudgetMonthlyOverride>> groupOverrides(List<BudgetMonthlyOverride> all) {
        Map<UUID, List<BudgetMonthlyOverride>> map = new HashMap<>();
        for (BudgetMonthlyOverride override : all) {
            map.computeIfAbsent(override.budgetId(), ignored -> new ArrayList<>()).add(override);
        }
        return map;
    }

    private static EffectiveBudgetState resolveEffectiveState(
            Budget budget,
            List<BudgetMonthlyOverride> overrides,
            String targetMonth) {
        if (Objects.isNull(targetMonth)) {
            BigDecimal latestLimit = budget.limitAmount();
            for (BudgetMonthlyOverride override : overrides) {
                if (override.active()) {
                    latestLimit = override.limitAmount();
                }
            }
            return new EffectiveBudgetState(true, latestLimit);
        }

        if (Objects.nonNull(budget.createdMonth()) && targetMonth.compareTo(budget.createdMonth()) < 0) {
            return new EffectiveBudgetState(false, budget.limitAmount());
        }

        BudgetMonthlyOverride applicable = null;
        for (BudgetMonthlyOverride override : overrides) {
            if (override.yearMonth().compareTo(targetMonth) <= 0) {
                applicable = override;
            } else {
                break;
            }
        }

        if (Objects.nonNull(applicable)) {
            return new EffectiveBudgetState(applicable.active(), applicable.limitAmount());
        }
        return new EffectiveBudgetState(true, budget.limitAmount());
    }

    private record EffectiveBudgetState(boolean active, BigDecimal limitAmount) {
    }
}
