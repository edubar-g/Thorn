package com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "transaction_budget_assignments")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BudgetAssignmentEntity {
    @Id
    @Column(length = 512)
    private String transactionKey;
    @Column(nullable = false)
    private UUID budgetId;
}
