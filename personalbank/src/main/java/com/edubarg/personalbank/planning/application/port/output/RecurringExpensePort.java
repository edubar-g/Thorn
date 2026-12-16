package com.edubarg.personalbank.planning.application.port.output;

import com.edubarg.personalbank.planning.domain.model.RecurringExpense;
import java.util.List;
import java.util.UUID;

public interface RecurringExpensePort {
    List<RecurringExpense> findAll();
    RecurringExpense save(RecurringExpense expense);
    boolean exists(UUID id);
    void delete(UUID id);
}
