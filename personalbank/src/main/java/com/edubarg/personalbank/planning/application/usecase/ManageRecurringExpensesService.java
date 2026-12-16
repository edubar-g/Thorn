package com.edubarg.personalbank.planning.application.usecase;

import com.edubarg.personalbank.planning.application.port.input.ManageRecurringExpensesUseCase;
import com.edubarg.personalbank.planning.application.port.output.RecurringExpensePort;
import com.edubarg.personalbank.planning.domain.model.RecurringExpense;
import java.math.BigDecimal;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class ManageRecurringExpensesService implements ManageRecurringExpensesUseCase {
    private static final Set<String> VALID_FREQUENCIES = Set.of("monthly", "quarterly", "yearly", "weekly");

    private final RecurringExpensePort expenses;

    @Override
    public List<RecurringExpense> list() {
        return expenses.findAll();
    }

    @Override
    public RecurringExpense create(RecurringExpense expense) {
        return expenses.save(normalize(UUID.randomUUID(), expense));
    }

    @Override
    public RecurringExpense update(UUID id, RecurringExpense expense) {
        if (!expenses.exists(id)) {
            throw new NoSuchElementException("Recurring expense not found: " + id);
        }
        return expenses.save(normalize(id, expense));
    }

    @Override
    public void delete(UUID id) {
        expenses.delete(id);
    }

    private RecurringExpense normalize(UUID id, RecurringExpense expense) {
        String name = Objects.isNull(expense.name()) ? "" : expense.name().trim();
        if (!StringUtils.hasText(name)) {
            throw new IllegalArgumentException("Recurring expense name is required");
        }
        if (Objects.isNull(expense.amount()) || expense.amount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Recurring expense amount must be positive");
        }
        String emoji = StringUtils.hasText(expense.emoji()) ? expense.emoji().trim() : "🔁";
        String currency = StringUtils.hasText(expense.currency()) ? expense.currency().trim().toUpperCase() : "EUR";
        String frequency = StringUtils.hasText(expense.frequency()) ? expense.frequency().trim().toLowerCase() : "monthly";
        if (!VALID_FREQUENCIES.contains(frequency)) {
            frequency = "monthly";
        }
        Integer billingDay = expense.billingDay();
        if (Objects.nonNull(billingDay) && (billingDay < 1 || billingDay > 31)) {
            billingDay = null;
        }
        return new RecurringExpense(id, name, emoji, expense.amount(), currency, frequency, billingDay);
    }
}
