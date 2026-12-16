package com.edubarg.personalbank.planning.application.port.input;

import com.edubarg.personalbank.planning.domain.model.MonthlyLimitSummary;
import java.time.LocalDate;

public interface ManageMonthlyLimitUseCase {
    MonthlyLimitSummary get(LocalDate dateFrom, LocalDate dateTo, String month);
}
