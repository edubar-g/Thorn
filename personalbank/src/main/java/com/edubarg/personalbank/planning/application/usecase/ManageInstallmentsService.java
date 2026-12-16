package com.edubarg.personalbank.planning.application.usecase;

import com.edubarg.personalbank.planning.application.port.input.ManageInstallmentsUseCase;
import com.edubarg.personalbank.planning.application.port.output.InstallmentPort;
import com.edubarg.personalbank.planning.domain.model.Installment;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class ManageInstallmentsService implements ManageInstallmentsUseCase {
    private final InstallmentPort installments;

    @Override
    public List<Installment> list() {
        return installments.findAll().stream()
                .map(this::withCalculatedAmounts)
                .toList();
    }

    @Override
    public Installment create(Installment installment) {
        return withCalculatedAmounts(installments.save(normalize(UUID.randomUUID(), installment)));
    }

    @Override
    public Installment update(UUID id, Installment installment) {
        if (!installments.exists(id)) {
            throw new NoSuchElementException("Installment not found: " + id);
        }
        return withCalculatedAmounts(installments.save(normalize(id, installment)));
    }

    @Override
    public void delete(UUID id) {
        installments.delete(id);
    }

    private Installment normalize(UUID id, Installment installment) {
        String name = Objects.isNull(installment.name()) ? "" : installment.name().trim();
        if (!StringUtils.hasText(name)) {
            throw new IllegalArgumentException("Installment name is required");
        }
        if (Objects.isNull(installment.totalAmount()) || installment.totalAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Installment totalAmount must be positive");
        }
        int totalInstallments = Math.max(1, installment.totalInstallments());
        int paidInstallments = Math.max(0, Math.min(totalInstallments, installment.paidInstallments()));
        String emoji = StringUtils.hasText(installment.emoji()) ? installment.emoji().trim() : "smartphone";
        String currency = StringUtils.hasText(installment.currency()) ? installment.currency().trim().toUpperCase() : "EUR";
        Integer billingDay = installment.billingDay();
        if (Objects.nonNull(billingDay) && (billingDay < 1 || billingDay > 31)) {
            billingDay = null;
        }
        return buildWithDerived(
                id,
                name,
                emoji,
                installment.totalAmount().setScale(2, RoundingMode.HALF_UP),
                totalInstallments,
                paidInstallments,
                billingDay,
                currency);
    }

    private Installment withCalculatedAmounts(Installment installment) {
        return buildWithDerived(
                installment.id(),
                installment.name(),
                installment.emoji(),
                installment.totalAmount(),
                installment.totalInstallments(),
                installment.paidInstallments(),
                installment.billingDay(),
                installment.currency());
    }

    private Installment buildWithDerived(
            UUID id,
            String name,
            String emoji,
            BigDecimal totalAmount,
            int totalInstallments,
            int paidInstallments,
            Integer billingDay,
            String currency) {
        int safeTotal = Math.max(1, totalInstallments);
        int safePaid = Math.max(0, Math.min(safeTotal, paidInstallments));
        BigDecimal monthly = totalAmount.divide(BigDecimal.valueOf(safeTotal), 2, RoundingMode.HALF_UP);
        BigDecimal remaining = safePaid >= safeTotal
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : totalAmount.subtract(monthly.multiply(BigDecimal.valueOf(safePaid)))
                        .max(BigDecimal.ZERO)
                        .setScale(2, RoundingMode.HALF_UP);
        return new Installment(
                id,
                name,
                emoji,
                totalAmount,
                safeTotal,
                safePaid,
                billingDay,
                currency,
                monthly,
                remaining);
    }
}
