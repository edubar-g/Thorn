package com.edubarg.personalbank.authentication.infrastructure.adapter.output.db;

import com.edubarg.personalbank.authentication.application.port.output.AuthUserPort;
import com.edubarg.personalbank.authentication.domain.model.AuthUser;
import com.edubarg.personalbank.authentication.infrastructure.adapter.output.db.repository.AuthUserRepository;
import com.edubarg.personalbank.authentication.infrastructure.adapter.output.db.mapper.AuthenticationEntityMapper;
import java.util.Optional;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class AuthUserAdapter implements AuthUserPort {
    private final AuthUserRepository repository;
    private final AuthenticationEntityMapper mapper;

    @Override
    public Optional<AuthUser> find(String username) {
        return Objects.isNull(username) ? Optional.empty() : repository.findById(username).map(mapper::authUserEntityToDomain);
    }
}
