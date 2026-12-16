package com.edubarg.personalbank.planning.infrastructure.adapter.output.db;

import com.edubarg.personalbank.planning.application.port.output.RecurringExpensePort;
import com.edubarg.personalbank.planning.domain.model.RecurringExpense;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.RecurringExpenseEntity;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.mapper.PlanningEntityMapper;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.RecurringExpenseRepository;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
@RequiredArgsConstructor
public class RecurringExpensePersistenceAdapter implements RecurringExpensePort {
    private final RecurringExpenseRepository recurringRepository;
    private final PlanningEntityMapper mapper;

    @Override
    public List<RecurringExpense> findAll() {
        return mapper.recurringExpenseEntityListToDomainList(recurringRepository.findAllByOrderByCreatedAtAsc());
    }

    @Override
    @Transactional
    public RecurringExpense save(RecurringExpense expense) {
        Instant createdAt = recurringRepository.findById(expense.id())
                .map(RecurringExpenseEntity::getCreatedAt)
                .orElseGet(Instant::now);
        return mapper.recurringExpenseEntityToDomain(
                recurringRepository.save(mapper.recurringExpenseDomainToEntity(expense, createdAt)));
    }

    @Override
    public boolean exists(UUID id) {
        return recurringRepository.existsById(id);
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        recurringRepository.deleteById(id);
    }
}
