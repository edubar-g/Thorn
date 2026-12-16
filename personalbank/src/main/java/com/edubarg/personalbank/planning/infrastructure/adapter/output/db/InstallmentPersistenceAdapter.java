package com.edubarg.personalbank.planning.infrastructure.adapter.output.db;

import com.edubarg.personalbank.planning.application.port.output.InstallmentPort;
import com.edubarg.personalbank.planning.domain.model.Installment;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.InstallmentEntity;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.mapper.PlanningEntityMapper;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.InstallmentRepository;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
@RequiredArgsConstructor
public class InstallmentPersistenceAdapter implements InstallmentPort {
    private final InstallmentRepository installmentRepository;
    private final PlanningEntityMapper mapper;

    @Override
    public List<Installment> findAll() {
        return mapper.installmentEntityListToDomainList(installmentRepository.findAllByOrderByCreatedAtAsc());
    }

    @Override
    @Transactional
    public Installment save(Installment installment) {
        Instant createdAt = installmentRepository.findById(installment.id())
                .map(InstallmentEntity::getCreatedAt)
                .orElseGet(Instant::now);
        return mapper.installmentEntityToDomain(
                installmentRepository.save(mapper.installmentDomainToEntity(installment, createdAt)));
    }

    @Override
    public boolean exists(UUID id) {
        return installmentRepository.existsById(id);
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        installmentRepository.deleteById(id);
    }
}
