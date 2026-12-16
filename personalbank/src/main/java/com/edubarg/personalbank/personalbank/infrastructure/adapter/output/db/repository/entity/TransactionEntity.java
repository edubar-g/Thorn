package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "account_transactions", indexes = @Index(columnList = "accountIdentificationHash"))
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(length = 2048, nullable = false)
    private String accountIdentificationHash;
    private String entryReference;
    private String detailId;
    @Embedded
    private MoneyEntity money;
    private String creditDebitIndicator;
    private String status;
    private LocalDate bookingDate;
    private LocalDate valueDate;
    private LocalDate transactionDate;
    private String creditorName;
    private String creditorIban;
    private String debtorName;
    private String debtorIban;
    @ElementCollection
    @CollectionTable(name = "transaction_remittance", joinColumns = @JoinColumn(name = "transaction_id"))
    @OrderColumn(name = "line_number")
    @Column(name = "information", length = 4096)
    private List<String> remittanceInformation;
    private String referenceNumber;
    private String merchantCategoryCode;
    @Embedded
    @AttributeOverrides({
        @AttributeOverride(name = "amount", column = @Column(name = "balance_after_amount", precision = 38, scale = 18)),
        @AttributeOverride(name = "currency", column = @Column(name = "balance_after_currency"))
    })
    private MoneyEntity balanceAfterTransaction;
    @Column(length = 4096)
    private String note;
}
