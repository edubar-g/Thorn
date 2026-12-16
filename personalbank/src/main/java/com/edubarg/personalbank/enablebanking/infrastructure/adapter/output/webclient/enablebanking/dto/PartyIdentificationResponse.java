package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record PartyIdentificationResponse(
        @JsonProperty("name") String name,
        @JsonProperty("postal_address") PostalAddressResponse postalAddress,
        @JsonProperty("organisation_id") GenericIdentificationResponse organisationId,
        @JsonProperty("private_id") GenericIdentificationResponse privateId,
        @JsonProperty("contact_details") ContactDetailsResponse contactDetails
) {
}
