package com.edubarg.personalbank.enablebanking.domain.model;

public record BankCredential(
        String name,
        String title,
        String description,
        Boolean required,
        String template
) {
}
