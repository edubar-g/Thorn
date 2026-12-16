package com.edubarg.personalbank.authentication.infrastructure.adapter.output.db.repository;

import com.edubarg.personalbank.authentication.infrastructure.adapter.output.db.entity.AuthSessionEntity;
import java.time.Instant;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface AuthSessionRepository extends JpaRepository<AuthSessionEntity, UUID> {
    boolean existsByIdAndUsernameAndRevokedAtIsNullAndExpiresAtAfter(UUID id, String username, Instant now);

    @Modifying
    @Query("update AuthSessionEntity s set s.revokedAt = :now where s.id = :id and s.username = :username and s.revokedAt is null")
    void revoke(@Param("id") UUID id, @Param("username") String username, @Param("now") Instant now);
}
