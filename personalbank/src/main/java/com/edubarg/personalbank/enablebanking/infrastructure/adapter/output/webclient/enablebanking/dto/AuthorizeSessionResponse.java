package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.UUID;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record AuthorizeSessionResponse(
        @JsonProperty("session_id") UUID sessionId,
        @JsonProperty("accounts") List<AccountResourceResponse> accounts,
        @JsonProperty("aspsp") ASPSPResponse aspsp,
        @JsonProperty("psu_type") String psuType,
        @JsonProperty("access") AccessResponse access
) {
}
