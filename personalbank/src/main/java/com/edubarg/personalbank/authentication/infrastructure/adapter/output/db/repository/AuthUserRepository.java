package com.edubarg.personalbank.authentication.infrastructure.adapter.output.db.repository;

import com.edubarg.personalbank.authentication.infrastructure.adapter.output.db.entity.AuthUserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AuthUserRepository extends JpaRepository<AuthUserEntity, String> {
}
