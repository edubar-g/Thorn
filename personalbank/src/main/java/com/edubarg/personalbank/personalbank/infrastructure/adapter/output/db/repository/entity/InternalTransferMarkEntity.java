package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "internal_transfer_marks")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InternalTransferMarkEntity {
    @Id
    @Column(name = "transaction_key", nullable = false, length = 512)
    private String transactionKey;
}
