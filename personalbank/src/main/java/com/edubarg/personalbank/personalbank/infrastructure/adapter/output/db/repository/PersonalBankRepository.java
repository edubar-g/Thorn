package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository;

import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.PersonalBankEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PersonalBankRepository extends JpaRepository<PersonalBankEntity, String> {
    Optional<PersonalBankEntity> findByIdIs(UUID id);
}
