package com.edubarg.personalbank.planning.application.usecase;

import com.edubarg.personalbank.planning.application.port.input.ManageGoalsUseCase;
import com.edubarg.personalbank.planning.application.port.output.GoalPort;
import com.edubarg.personalbank.planning.application.port.output.PlanningBankingReadPort;
import com.edubarg.personalbank.planning.domain.model.Goal;
import com.edubarg.personalbank.planning.domain.model.GoalSummary;
import com.edubarg.personalbank.planning.domain.model.LinkedAccountSnapshot;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class ManageGoalsService implements ManageGoalsUseCase {
    private final GoalPort goals;
    private final PlanningBankingReadPort banking;

    @Override
    public List<GoalSummary> list() {
        List<Goal> storedGoals = goals.findAll();
        boolean needsAccounts = storedGoals.stream().anyMatch(goal -> Objects.nonNull(goal.linkedAccountId()));
        Map<UUID, LinkedAccountSnapshot> accountsById = needsAccounts ? banking.findConnectedAccounts() : Map.of();

        return storedGoals.stream()
                .map(goal -> toSummary(goal, accountsById))
                .toList();
    }

    @Override
    public Goal create(Goal goal) {
        return goals.save(normalize(UUID.randomUUID(), goal));
    }

    @Override
    public Goal update(UUID id, Goal goal) {
        if (!goals.exists(id)) {
            throw new NoSuchElementException("Goal not found: " + id);
        }
        return goals.save(normalize(id, goal));
    }

    @Override
    public void delete(UUID id) {
        goals.delete(id);
    }

    private GoalSummary toSummary(Goal goal, Map<UUID, LinkedAccountSnapshot> accountsById) {
        LinkedAccountSnapshot linked = Objects.nonNull(goal.linkedAccountId())
                ? accountsById.get(goal.linkedAccountId())
                : null;
        BigDecimal effectiveAmount = Objects.nonNull(linked) && Objects.nonNull(linked.balance())
                ? linked.balance().max(BigDecimal.ZERO)
                : goal.currentAmount();
        String effectiveCurrency = Objects.nonNull(linked) && StringUtils.hasText(linked.currency())
                ? linked.currency()
                : goal.currency();
        return new GoalSummary(
                goal.id(),
                goal.name(),
                goal.emoji(),
                goal.currentAmount(),
                effectiveAmount,
                goal.targetAmount(),
                effectiveCurrency,
                goal.linkedAccountId(),
                Objects.nonNull(linked) ? linked.label() : null,
                goal.targetDate());
    }

    private Goal normalize(UUID id, Goal goal) {
        String name = Objects.isNull(goal.name()) ? "" : goal.name().trim();
        if (!StringUtils.hasText(name)) {
            throw new IllegalArgumentException("Goal name is required");
        }
        if (Objects.isNull(goal.targetAmount()) || goal.targetAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Goal targetAmount must be positive");
        }
        BigDecimal current = Objects.isNull(goal.currentAmount()) ? BigDecimal.ZERO : goal.currentAmount().max(BigDecimal.ZERO);
        String emoji = StringUtils.hasText(goal.emoji()) ? goal.emoji().trim() : "shield-check";
        String currency = StringUtils.hasText(goal.currency()) ? goal.currency().trim().toUpperCase() : "EUR";
        String targetDate = StringUtils.hasText(goal.targetDate()) ? goal.targetDate().trim() : null;
        return new Goal(id, name, emoji, current, goal.targetAmount(), currency, goal.linkedAccountId(), targetDate);
    }
}
