package com.edubarg.personalbank.enablebanking.domain.model;

public record BankCustomerContext(
        String ipAddress,
        String userAgent,
        String referer,
        String accept,
        String acceptCharset,
        String acceptEncoding,
        String acceptLanguage,
        String geoLocation
) {
}
