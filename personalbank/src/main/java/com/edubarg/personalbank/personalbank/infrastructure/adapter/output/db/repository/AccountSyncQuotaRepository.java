package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository;

import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.AccountSyncQuotaEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountSyncQuotaRepository extends JpaRepository<AccountSyncQuotaEntity, String> {
}
