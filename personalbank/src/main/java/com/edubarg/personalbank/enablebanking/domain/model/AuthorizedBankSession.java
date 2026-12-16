package com.edubarg.personalbank.enablebanking.domain.model;

import java.util.List;
import java.util.UUID;

public record AuthorizedBankSession(
        UUID id,
        List<BankAccount> accounts,
        String bankName,
        String bankCountry,
        String customerType,
        BankConsent consent
) {
}
