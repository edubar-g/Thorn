package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.UUID;
import lombok.Getter;
import lombok.Builder;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "connected_accounts")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PersonalBankEntity {
    @Id
    @Column(length = 2048)
    private String identificationHash;
    private UUID id;
    private UUID sessionId;
    private String bankName;
    @Column(length = 120)
    private String displayName;
    private String bankCountry;
    private String iban;
    private String otherIdentification;
    private String holderName;
    @Column(length = 1024)
    private String description;
    private String currency;
    private String accountType;
    private OffsetDateTime validUntil;
}
