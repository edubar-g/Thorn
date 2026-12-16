package com.edubarg.personalbank.planning.application.port.input;

import com.edubarg.personalbank.planning.domain.model.BillingCycleStart;
import java.time.LocalDate;
import java.util.List;

public interface ManageBillingCyclesUseCase {
    List<BillingCycleStart> list();
    BillingCycleStart mark(String transactionKey, LocalDate startDate);
    void remove(String yearMonth);
}
