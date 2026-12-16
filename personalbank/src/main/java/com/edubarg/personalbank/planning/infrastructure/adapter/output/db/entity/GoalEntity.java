package com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "goals")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GoalEntity {
    @Id
    private UUID id;
    @Column(nullable = false, length = 128)
    private String name;
    @Column(nullable = false, length = 16)
    private String emoji;
    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal currentAmount;
    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal targetAmount;
    @Column(nullable = false, length = 8)
    private String currency;
    private UUID linkedAccountId;
    @Column(length = 32)
    private String targetDate;
    @Column(nullable = false)
    private Instant createdAt;
}
