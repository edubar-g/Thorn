package com.edubarg.personalbank.planning.infrastructure.adapter.output.db;

import com.edubarg.personalbank.planning.application.port.output.BillingCyclePort;
import com.edubarg.personalbank.planning.domain.model.BillingCycleStart;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.mapper.PlanningEntityMapper;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.BillingCycleStartRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
@RequiredArgsConstructor
public class BillingCyclePersistenceAdapter implements BillingCyclePort {
    private final BillingCycleStartRepository repository;
    private final PlanningEntityMapper mapper;

    @Override
    public List<BillingCycleStart> findAll() {
        return mapper.billingCycleStartEntityListToDomainList(repository.findAllByOrderByYearMonthAsc());
    }

    @Override
    @Transactional
    public BillingCycleStart save(BillingCycleStart cycleStart) {
        return mapper.billingCycleStartEntityToDomain(
                repository.save(mapper.billingCycleStartDomainToEntity(cycleStart)));
    }

    @Override
    @Transactional
    public void deleteByYearMonth(String yearMonth) {
        repository.deleteById(yearMonth);
    }
}
