package com.edubarg.personalbank.authentication.infrastructure.adapter.output.db.mapper;

import com.edubarg.personalbank.authentication.domain.model.AuthUser;
import com.edubarg.personalbank.authentication.domain.model.AuthSession;
import com.edubarg.personalbank.authentication.infrastructure.adapter.output.db.entity.AuthUserEntity;
import com.edubarg.personalbank.authentication.infrastructure.adapter.output.db.entity.AuthSessionEntity;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING, unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface AuthenticationEntityMapper {
    AuthUser authUserEntityToDomain(AuthUserEntity entity);
    AuthSessionEntity authSessionDomainToEntity(AuthSession session);
}
