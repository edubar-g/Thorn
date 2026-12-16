package com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity;

import java.io.Serializable;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class BudgetMonthlyLimitId implements Serializable {
    private UUID budgetId;
    private String yearMonth;
}
