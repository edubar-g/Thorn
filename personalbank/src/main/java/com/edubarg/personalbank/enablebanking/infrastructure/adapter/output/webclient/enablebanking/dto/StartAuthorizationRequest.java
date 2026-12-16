package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.net.URI;
import java.util.Map;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record StartAuthorizationRequest(
        @JsonProperty("access") AccessRequest access,
        @JsonProperty("aspsp") ASPSPRequest aspsp,
        @JsonProperty("state") String state,
        @JsonProperty("redirect_url") URI redirectUrl,
        @JsonProperty("psu_type") String psuType,
        @JsonProperty("auth_method") String authMethod,
        @JsonProperty("credentials") Map<String, Object> credentials,
        @JsonProperty("credentials_autosubmit") Boolean credentialsAutosubmit,
        @JsonProperty("language") String language,
        @JsonProperty("psu_id") String psuId
) {
}
