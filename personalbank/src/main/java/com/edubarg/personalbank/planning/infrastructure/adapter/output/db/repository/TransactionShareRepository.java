package com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository;

import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity.TransactionShareEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransactionShareRepository extends JpaRepository<TransactionShareEntity, String> {
}
