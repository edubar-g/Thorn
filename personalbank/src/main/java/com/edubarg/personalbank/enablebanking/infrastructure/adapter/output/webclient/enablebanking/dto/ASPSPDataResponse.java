package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.net.URI;
import java.util.List;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ASPSPDataResponse(
        @JsonProperty("name") String name,
        @JsonProperty("country") String country,
        @JsonProperty("logo") URI logo,
        @JsonProperty("psu_types") List<String> psuTypes,
        @JsonProperty("auth_methods") List<AuthMethodResponse> authMethods,
        @JsonProperty("maximum_consent_validity") Long maximumConsentValidity,
        @JsonProperty("sandbox") SandboxInfoResponse sandbox,
        @JsonProperty("beta") Boolean beta,
        @JsonProperty("bic") String bic,
        @JsonProperty("required_psu_headers") List<String> requiredPsuHeaders,
        @JsonProperty("group") ASPSPGroupResponse group
) {
}
