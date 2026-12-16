package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.UUID;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record AccountResourceResponse(
        @JsonProperty("account_id") AccountIdentificationResponse accountId,
        @JsonProperty("all_account_ids") List<GenericIdentificationResponse> allAccountIds,
        @JsonProperty("account_servicer") FinancialInstitutionIdentificationResponse accountServicer,
        @JsonProperty("name") String name,
        @JsonProperty("details") String details,
        @JsonProperty("usage") String usage,
        @JsonProperty("cash_account_type") String cashAccountType,
        @JsonProperty("product") String product,
        @JsonProperty("currency") String currency,
        @JsonProperty("psu_status") String psuStatus,
        @JsonProperty("credit_limit") AmountTypeResponse creditLimit,
        @JsonProperty("legal_age") Boolean legalAge,
        @JsonProperty("postal_address") PostalAddressResponse postalAddress,
        @JsonProperty("uid") UUID uid,
        @JsonProperty("identification_hash") String identificationHash,
        @JsonProperty("identification_hashes") List<String> identificationHashes
) {
}
