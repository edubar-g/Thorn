package com.edubarg.personalbank.planning.infrastructure.adapter.output.db;

import com.edubarg.personalbank.planning.application.port.output.GoalPort;
import com.edubarg.personalbank.planning.domain.model.Goal;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.GoalEntity;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.mapper.PlanningEntityMapper;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.GoalRepository;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
@RequiredArgsConstructor
public class GoalPersistenceAdapter implements GoalPort {
    private final GoalRepository goalRepository;
    private final PlanningEntityMapper mapper;

    @Override
    public List<Goal> findAll() {
        return mapper.goalEntityListToDomainList(goalRepository.findAllByOrderByCreatedAtAsc());
    }

    @Override
    @Transactional
    public Goal save(Goal goal) {
        Instant createdAt = goalRepository.findById(goal.id())
                .map(GoalEntity::getCreatedAt)
                .orElseGet(Instant::now);
        return mapper.goalEntityToDomain(goalRepository.save(mapper.goalDomainToEntity(goal, createdAt)));
    }

    @Override
    public boolean exists(UUID id) {
        return goalRepository.existsById(id);
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        goalRepository.deleteById(id);
    }
}
