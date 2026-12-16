package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.net.URI;
import java.util.List;
import java.util.UUID;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record GetApplicationResponse(
        @JsonProperty("name") String name,
        @JsonProperty("description") String description,
        @JsonProperty("kid") UUID kid,
        @JsonProperty("environment") String environment,
        @JsonProperty("redirect_urls") List<URI> redirectUrls,
        @JsonProperty("active") Boolean active,
        @JsonProperty("countries") List<String> countries,
        @JsonProperty("services") List<String> services
) {
}
