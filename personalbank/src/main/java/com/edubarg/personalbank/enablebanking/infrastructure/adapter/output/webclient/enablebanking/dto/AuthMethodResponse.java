package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record AuthMethodResponse(
        @JsonProperty("name") String name,
        @JsonProperty("title") String title,
        @JsonProperty("psu_type") String psuType,
        @JsonProperty("credentials") List<CredentialResponse> credentials,
        @JsonProperty("approach") String approach,
        @JsonProperty("hidden_method") Boolean hiddenMethod
) {
}
