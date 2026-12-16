package com.edubarg.personalbank.authentication.infrastructure.adapter.input.rest.mapper;

import com.edubarg.personalbank.authentication.domain.model.AccessToken;
import com.edubarg.personalbank.authentication.infrastructure.adapter.input.rest.dto.LoginResponse;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING, unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface AuthenticationRestMapper {
    LoginResponse accessTokenDomainToResponse(AccessToken token);
}
