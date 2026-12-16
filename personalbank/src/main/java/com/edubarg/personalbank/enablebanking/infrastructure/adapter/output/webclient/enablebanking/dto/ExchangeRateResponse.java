package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ExchangeRateResponse(
        @JsonProperty("unit_currency") String unitCurrency,
        @JsonProperty("exchange_rate") String exchangeRate,
        @JsonProperty("rate_type") String rateType,
        @JsonProperty("contract_identification") String contractIdentification,
        @JsonProperty("instructed_amount") AmountTypeResponse instructedAmount
) {
}
