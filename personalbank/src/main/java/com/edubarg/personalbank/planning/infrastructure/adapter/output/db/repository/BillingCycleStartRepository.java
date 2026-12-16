package com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository;

import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.BillingCycleStartEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BillingCycleStartRepository extends JpaRepository<BillingCycleStartEntity, String> {
    List<BillingCycleStartEntity> findAllByOrderByYearMonthAsc();
}
