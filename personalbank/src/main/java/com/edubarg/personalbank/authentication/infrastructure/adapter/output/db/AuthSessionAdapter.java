package com.edubarg.personalbank.authentication.infrastructure.adapter.output.db;

import com.edubarg.personalbank.authentication.application.port.output.AuthSessionPort;
import com.edubarg.personalbank.authentication.domain.model.AuthSession;
import com.edubarg.personalbank.authentication.infrastructure.adapter.output.db.repository.AuthSessionRepository;
import com.edubarg.personalbank.authentication.infrastructure.adapter.output.db.mapper.AuthenticationEntityMapper;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
@RequiredArgsConstructor
public class AuthSessionAdapter implements AuthSessionPort {
    private final AuthSessionRepository repository;
    private final AuthenticationEntityMapper mapper;

    @Override
    public void save(AuthSession session) {
        repository.save(mapper.authSessionDomainToEntity(session));
    }

    @Override
    @Transactional
    public void revoke(UUID sessionId, String username, Instant now) {
        repository.revoke(sessionId, username, now);
    }

    @Override
    public boolean isActive(UUID sessionId, String username, Instant now) {
        return repository.existsByIdAndUsernameAndRevokedAtIsNullAndExpiresAtAfter(sessionId, username, now);
    }
}
