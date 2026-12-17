package com.edubarg.personalbank.planning.infrastructure.adapter.output.db.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "transaction_shares")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionShareEntity {
    @Id
    @Column(name = "transaction_key", nullable = false, length = 512)
    private String transactionKey;

    @Column(name = "share_amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;
}
