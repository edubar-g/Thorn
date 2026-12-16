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

@Entity
@Table(name = "auth_users")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthUserEntity {
    @Id
    @Column(length = 128)
    private String username;
    @Column(nullable = false, length = 512)
    private String passwordHash;
}
