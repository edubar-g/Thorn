package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
@Table(name = "account_balances", indexes = @Index(columnList = "accountIdentificationHash"))
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BalanceEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(length = 2048, nullable = false)
    private String accountIdentificationHash;
    private String name;
    private String type;
    @Embedded
    private MoneyEntity money;
    private OffsetDateTime lastChangedAt;
    private LocalDate referenceDate;
    private String lastTransactionReference;
}
