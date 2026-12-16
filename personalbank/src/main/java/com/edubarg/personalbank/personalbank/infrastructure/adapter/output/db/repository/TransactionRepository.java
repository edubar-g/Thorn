package com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository;

import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.TransactionEntity;
import java.time.LocalDate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface TransactionRepository extends JpaRepository<TransactionEntity, Long> {
    void deleteByAccountIdentificationHash(String identificationHash);

    @Query("""
            select t from TransactionEntity t
            where t.accountIdentificationHash = :accountHash
              and (cast(:dateFrom as date) is null or t.bookingDate >= :dateFrom)
              and (cast(:dateTo as date) is null or t.bookingDate <= :dateTo)
              and (cast(:status as string) is null or t.status = :status)
            order by t.bookingDate desc, t.id desc
            """)
    Page<TransactionEntity> findTransactions(@Param("accountHash") String identificationHash,
            @Param("dateFrom") LocalDate dateFrom, @Param("dateTo") LocalDate dateTo,
            @Param("status") String status, Pageable pageable);

    @Query(value = """
            select t
            from TransactionEntity t
            join PersonalBankEntity a on a.identificationHash = t.accountIdentificationHash
            where (cast(:dateFrom as date) is null or t.bookingDate >= :dateFrom)
              and (cast(:dateTo as date) is null or t.bookingDate <= :dateTo)
              and (cast(:status as string) is null or t.status = :status)
            order by t.bookingDate desc, t.id desc
            """, countQuery = """
            select count(t) from TransactionEntity t
            join PersonalBankEntity a on a.identificationHash = t.accountIdentificationHash
            where (cast(:dateFrom as date) is null or t.bookingDate >= :dateFrom)
              and (cast(:dateTo as date) is null or t.bookingDate <= :dateTo)
              and (cast(:status as string) is null or t.status = :status)
            """)
    Page<TransactionEntity> findAllTransactions(@Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo, @Param("status") String status, Pageable pageable);
}
