package com.edubarg.personalbank.planning.application.usecase;

import com.edubarg.personalbank.planning.application.port.input.ManageBillingCyclesUseCase;
import com.edubarg.personalbank.planning.application.port.output.BillingCyclePort;
import com.edubarg.personalbank.planning.domain.model.BillingCycleStart;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class ManageBillingCyclesService implements ManageBillingCyclesUseCase {
    private static final int NEXT_MONTH_CUTOFF_DAY = 15;

    private final BillingCyclePort billingCycles;

    @Override
    public List<BillingCycleStart> list() {
        return billingCycles.findAll();
    }

    @Override
    public BillingCycleStart mark(String transactionKey, LocalDate startDate) {
        if (!StringUtils.hasText(transactionKey)) {
            throw new IllegalArgumentException("transactionKey is required");
        }
        if (Objects.isNull(startDate)) {
            throw new IllegalArgumentException("startDate is required");
        }
        String targetYearMonth = resolveCycleMonth(startDate);
        return billingCycles.save(new BillingCycleStart(targetYearMonth, startDate, transactionKey.trim()));
    }

    @Override
    public void remove(String rawYearMonth) {
        if (!StringUtils.hasText(rawYearMonth)) {
            throw new IllegalArgumentException("yearMonth is required");
        }
        String normalized;
        try {
            normalized = YearMonth.parse(rawYearMonth.trim()).toString();
        } catch (DateTimeParseException ex) {
            throw new IllegalArgumentException("Invalid yearMonth format, expected YYYY-MM: " + rawYearMonth, ex);
        }
        billingCycles.deleteByYearMonth(normalized);
    }

    public static String resolveCycleMonth(LocalDate startDate) {
        YearMonth ym = YearMonth.from(startDate);
        if (startDate.getDayOfMonth() >= NEXT_MONTH_CUTOFF_DAY) {
            return ym.plusMonths(1).toString();
        }
        return ym.toString();
    }
}
