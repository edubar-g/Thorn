package com.edubarg.personalbank.enablebanking.domain.model;

import java.net.URI;
import java.util.List;

public record Bank(
        String name,
        String country,
        URI logo,
        Long maximumConsentValiditySeconds,
        List<String> customerTypes,
        List<BankAuthenticationMethod> authenticationMethods,
        List<String> requiredCustomerHeaders
) {
}
