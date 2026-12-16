package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.OffsetDateTime;
import java.util.List;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record AccessResponse(
        @JsonProperty("accounts") List<AccountIdentificationResponse> accounts,
        @JsonProperty("balances") Boolean balances,
        @JsonProperty("transactions") Boolean transactions,
        @JsonProperty("transactions_extended_history") Boolean transactionsExtendedHistory,
        @JsonProperty("valid_until") OffsetDateTime validUntil
) {
}
