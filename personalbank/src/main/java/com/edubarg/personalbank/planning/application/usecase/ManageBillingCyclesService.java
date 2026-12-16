package com.edubarg.personalbank.planning.application.usecase;

import com.edubarg.personalbank.planning.application.port.input.ManageBillingCyclesUseCase;
import com.edubarg.personalbank.planning.application.port.output.BillingCyclePort;
import com.edubarg.personalbank.planning.application.port.output.PlanningBankingReadPort;
import com.edubarg.personalbank.planning.domain.model.BillingCycleStart;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class ManageBillingCyclesService implements ManageBillingCyclesUseCase {
    private static final int NEXT_MONTH_CUTOFF_DAY = 15;
    private static final BigDecimal MIN_CYCLE_INCOME_AMOUNT = new BigDecimal("1500");

    private final BillingCyclePort billingCycles;
    private final PlanningBankingReadPort banking;

    @Override
    public List<BillingCycleStart> list() {
        return billingCycles.findAll();
    }

    @Override
    public BillingCycleStart mark(String transactionKey, LocalDate startDate) {
        if (!StringUtils.hasText(transactionKey)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "transactionKey is required");
        }
        if (Objects.isNull(startDate)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "startDate is required");
        }
        String key = transactionKey.trim();
        BigDecimal incomeAmount = banking.findIncomeAmount(key, startDate)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Solo los ingresos reales superiores a 1500 EUR pueden iniciar un ciclo"));
        if (incomeAmount.compareTo(MIN_CYCLE_INCOME_AMOUNT) <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Solo los ingresos superiores a 1500 EUR pueden iniciar un ciclo");
        }
        String targetYearMonth = resolveCycleMonth(startDate);
        return billingCycles.save(new BillingCycleStart(targetYearMonth, startDate, key));
    }

    @Override
    public void remove(String rawYearMonth) {
        if (!StringUtils.hasText(rawYearMonth)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "yearMonth is required");
        }
        String normalized;
        try {
            normalized = YearMonth.parse(rawYearMonth.trim()).toString();
        } catch (DateTimeParseException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid yearMonth format, expected YYYY-MM: " + rawYearMonth,
                    ex);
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
