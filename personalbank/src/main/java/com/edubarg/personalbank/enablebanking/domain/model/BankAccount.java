package com.edubarg.personalbank.enablebanking.domain.model;

import java.util.List;
import java.util.UUID;

public record BankAccount(
        UUID id,
        String iban,
        String otherIdentification,
        String identificationHash,
        List<String> identificationHashes,
        String holderName,
        String description,
        String currency,
        String accountType,
        Money creditLimit
) {
}
