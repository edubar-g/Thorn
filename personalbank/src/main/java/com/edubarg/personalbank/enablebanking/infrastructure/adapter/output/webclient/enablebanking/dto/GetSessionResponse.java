package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record GetSessionResponse(
        @JsonProperty("status") String status,
        @JsonProperty("accounts") List<UUID> accounts,
        @JsonProperty("accounts_data") List<SessionAccountResponse> accountsData,
        @JsonProperty("aspsp") ASPSPResponse aspsp,
        @JsonProperty("psu_type") String psuType,
        @JsonProperty("psu_id_hash") String psuIdHash,
        @JsonProperty("access") AccessResponse access,
        @JsonProperty("created") OffsetDateTime created,
        @JsonProperty("authorized") OffsetDateTime authorized,
        @JsonProperty("closed") OffsetDateTime closed
) {
}
