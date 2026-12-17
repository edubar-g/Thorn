package com.edubarg.personalbank.planning.infrastructure.adapter.output.db;

import com.edubarg.personalbank.planning.application.port.output.BudgetPort;
import com.edubarg.personalbank.planning.domain.model.Budget;
import com.edubarg.personalbank.planning.domain.model.BudgetMonthlyOverride;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.BudgetAssignmentEntity;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.BudgetEntity;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.TransactionShareEntity;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.mapper.PlanningEntityMapper;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.BudgetAssignmentRepository;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.BudgetMonthlyLimitRepository;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.BudgetRepository;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.TransactionShareRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
@RequiredArgsConstructor
public class BudgetPersistenceAdapter implements BudgetPort {
    private final BudgetRepository budgetRepository;
    private final BudgetMonthlyLimitRepository monthlyLimitRepository;
    private final BudgetAssignmentRepository assignmentRepository;
    private final TransactionShareRepository transactionShareRepository;
    private final PlanningEntityMapper mapper;

    @Override
    public List<Budget> findAll() {
        return mapper.budgetEntityListToDomainList(budgetRepository.findAllByOrderByCreatedAtAsc());
    }

    @Override
    public Optional<Budget> findById(UUID id) {
        return budgetRepository.findById(id).map(mapper::budgetEntityToDomain);
    }

    @Override
    @Transactional
    public Budget save(Budget budget) {
        Instant createdAt = budgetRepository.findById(budget.id())
                .map(BudgetEntity::getCreatedAt)
                .orElseGet(Instant::now);
        return mapper.budgetEntityToDomain(budgetRepository.save(mapper.budgetDomainToEntity(budget, createdAt)));
    }

    @Override
    public boolean exists(UUID id) {
        return budgetRepository.existsById(id);
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        budgetRepository.deleteById(id);
    }

    @Override
    public List<BudgetMonthlyOverride> findAllMonthlyOverrides() {
        return mapper.budgetMonthlyLimitEntityListToDomainList(
                monthlyLimitRepository.findAllByOrderByYearMonthAsc());
    }

    @Override
    public List<BudgetMonthlyOverride> findMonthlyOverridesByBudget(UUID budgetId) {
        return mapper.budgetMonthlyLimitEntityListToDomainList(
                monthlyLimitRepository.findByBudgetIdOrderByYearMonthAsc(budgetId));
    }

    @Override
    @Transactional
    public void saveMonthlyOverride(BudgetMonthlyOverride override) {
        monthlyLimitRepository.save(mapper.budgetMonthlyOverrideDomainToEntity(override));
    }

    @Override
    @Transactional
    public void deleteMonthlyOverridesByBudget(UUID budgetId) {
        monthlyLimitRepository.deleteByBudgetId(budgetId);
    }

    @Override
    public Map<String, UUID> findAllAssignments() {
        Map<String, UUID> result = new LinkedHashMap<>();
        for (BudgetAssignmentEntity entity : assignmentRepository.findAll()) {
            result.put(entity.getTransactionKey(), entity.getBudgetId());
        }
        return result;
    }

    @Override
    @Transactional
    public void saveAssignment(String transactionKey, UUID budgetId) {
        assignmentRepository.save(BudgetAssignmentEntity.builder()
                .transactionKey(transactionKey)
                .budgetId(budgetId)
                .build());
    }

    @Override
    @Transactional
    public void deleteAssignment(String transactionKey) {
        assignmentRepository.deleteById(transactionKey);
    }

    @Override
    @Transactional
    public void deleteAssignmentsByBudget(UUID budgetId) {
        assignmentRepository.deleteByBudgetId(budgetId);
    }

    @Override
    public Map<String, BigDecimal> findAllTransactionShares() {
        Map<String, BigDecimal> result = new LinkedHashMap<>();
        for (TransactionShareEntity entity : transactionShareRepository.findAll()) {
            result.put(entity.getTransactionKey(), entity.getAmount());
        }
        return result;
    }

    @Override
    @Transactional
    public void saveTransactionShare(String transactionKey, BigDecimal amount) {
        transactionShareRepository.save(TransactionShareEntity.builder()
                .transactionKey(transactionKey)
                .amount(amount)
                .build());
    }

    @Override
    @Transactional
    public void deleteTransactionShare(String transactionKey) {
        transactionShareRepository.deleteById(transactionKey);
    }
}
