package com.edubarg.personalbank.planning.application.port.input;

import com.edubarg.personalbank.planning.domain.model.RecurringExpense;
import java.util.List;
import java.util.UUID;

public interface ManageRecurringExpensesUseCase {
    List<RecurringExpense> list();
    RecurringExpense create(RecurringExpense expense);
    RecurringExpense update(UUID id, RecurringExpense expense);
    void delete(UUID id);
}
