package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDate;
import java.time.OffsetDateTime;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record BalanceResourceResponse(
        @JsonProperty("name") String name,
        @JsonProperty("balance_amount") AmountTypeResponse balanceAmount,
        @JsonProperty("balance_type") String balanceType,
        @JsonProperty("last_change_date_time") OffsetDateTime lastChangeDateTime,
        @JsonProperty("reference_date") LocalDate referenceDate,
        @JsonProperty("last_committed_transaction") String lastCommittedTransaction
) {
}
