package com.edubarg.personalbank.authentication.infrastructure.adapter.output.db.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Column;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "auth_sessions")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthSessionEntity {
    @Id
    private UUID id;
    @Column(nullable = false, length = 128)
    private String username;
    @Column(nullable = false)
    private Instant expiresAt;
    private Instant revokedAt;
}
