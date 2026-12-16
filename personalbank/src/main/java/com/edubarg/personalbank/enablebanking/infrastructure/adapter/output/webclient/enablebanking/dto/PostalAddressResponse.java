package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record PostalAddressResponse(
        @JsonProperty("address_type") String addressType,
        @JsonProperty("department") String department,
        @JsonProperty("sub_department") String subDepartment,
        @JsonProperty("street_name") String streetName,
        @JsonProperty("building_number") String buildingNumber,
        @JsonProperty("post_code") String postCode,
        @JsonProperty("town_name") String townName,
        @JsonProperty("country_sub_division") String countrySubDivision,
        @JsonProperty("country") String country,
        @JsonProperty("address_line") List<String> addressLine
) {
}
