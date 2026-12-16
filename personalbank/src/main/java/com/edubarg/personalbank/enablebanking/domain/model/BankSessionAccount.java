package com.edubarg.personalbank.enablebanking.domain.model;

import java.util.List;
import java.util.UUID;

public record BankSessionAccount(
        UUID id,
        String identificationHash,
        List<String> identificationHashes
) {
}
