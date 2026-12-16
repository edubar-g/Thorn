package com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository;

import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.RecurringExpenseEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RecurringExpenseRepository extends JpaRepository<RecurringExpenseEntity, UUID> {
    List<RecurringExpenseEntity> findAllByOrderByCreatedAtAsc();
}
