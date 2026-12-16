package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "account_sync_quotas")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AccountSyncQuotaEntity {
    @Id
    @Column(length = 2048)
    private String accountIdentificationHash;
    private int maxSyncs;
    private int remainingSyncs;
    private Instant windowStartedAt;
    private Instant windowResetAt;
    private Instant lastSyncedAt;
}
