package com.edubarg.personalbank.planning.application.port.output;

import com.edubarg.personalbank.planning.domain.model.BillingCycleStart;
import java.util.List;

public interface BillingCyclePort {
    List<BillingCycleStart> findAll();
    BillingCycleStart save(BillingCycleStart cycleStart);
    void deleteByYearMonth(String yearMonth);
}
