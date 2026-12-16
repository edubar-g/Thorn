package com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "billing_cycle_starts")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BillingCycleStartEntity {
    @Id
    @Column(name = "cycle_month", nullable = false, length = 7)
    private String yearMonth;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "transaction_key", nullable = false, length = 512)
    private String transactionKey;
}
