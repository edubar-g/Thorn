package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record FinancialInstitutionIdentificationResponse(
        @JsonProperty("bic_fi") String bicFi,
        @JsonProperty("clearing_system_member_id") ClearingSystemMemberIdentificationResponse clearingSystemMemberId,
        @JsonProperty("name") String name
) {
}
