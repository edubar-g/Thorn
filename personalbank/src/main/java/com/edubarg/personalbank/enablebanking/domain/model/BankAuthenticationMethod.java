package com.edubarg.personalbank.enablebanking.domain.model;

import java.util.List;

public record BankAuthenticationMethod(
        String name,
        String title,
        String customerType,
        String approach,
        Boolean hidden,
        List<BankCredential> credentials
) {
}
