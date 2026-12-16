package com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "budget_monthly_limits")
@IdClass(BudgetMonthlyLimitId.class)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BudgetMonthlyLimitEntity {
    @Id
    @Column(name = "budget_id", nullable = false)
    private UUID budgetId;

    @Id
    @Column(name = "budget_month", nullable = false, length = 7)
    private String yearMonth;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal limitAmount;

    @Column(nullable = false)
    private boolean active;
}
