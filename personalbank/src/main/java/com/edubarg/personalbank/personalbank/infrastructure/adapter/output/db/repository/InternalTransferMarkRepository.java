package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository;

import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.InternalTransferMarkEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InternalTransferMarkRepository extends JpaRepository<InternalTransferMarkEntity, String> {
}
