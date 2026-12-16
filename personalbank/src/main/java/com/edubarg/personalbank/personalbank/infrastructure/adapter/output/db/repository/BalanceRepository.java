package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository;

import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.BalanceEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BalanceRepository extends JpaRepository<BalanceEntity, Long> {
    List<BalanceEntity> findByAccountIdentificationHashOrderByIdAsc(String identificationHash);
    void deleteByAccountIdentificationHash(String identificationHash);
}
