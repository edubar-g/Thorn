package com.edubarg.personalbank.planning;

import com.edubarg.personalbank.planning.application.port.output.BillingCyclePort;
import com.edubarg.personalbank.planning.application.usecase.ManageBillingCyclesService;
import com.edubarg.personalbank.planning.domain.model.BillingCycleStart;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ManageBillingCyclesServiceTests {

    private static class InMemoryBillingCyclePort implements BillingCyclePort {
        private final Map<String, BillingCycleStart> store = new LinkedHashMap<>();

        @Override
        public List<BillingCycleStart> findAll() {
            return store.values().stream()
                    .sorted(Comparator.comparing(BillingCycleStart::yearMonth))
                    .toList();
        }

        @Override
        public BillingCycleStart save(BillingCycleStart cycleStart) {
            store.put(cycleStart.yearMonth(), cycleStart);
            return cycleStart;
        }

        @Override
        public void deleteByYearMonth(String yearMonth) {
            store.remove(yearMonth);
        }
    }

    @Test
    void lateMonthIncomeStartsNextCalendarMonthCycle() {
        ManageBillingCyclesService service = new ManageBillingCyclesService(new InMemoryBillingCyclePort());

        BillingCycleStart decCycle = service.mark("tx-nomina-nov", LocalDate.of(2026, 11, 28));
        BillingCycleStart janCycle = service.mark("tx-nomina-dic", LocalDate.of(2026, 12, 27));

        assertEquals("2026-12", decCycle.yearMonth());
        assertEquals(LocalDate.of(2026, 11, 28), decCycle.startDate());
        assertEquals("2027-01", janCycle.yearMonth());
        assertEquals(2, service.list().size());
    }

    @Test
    void earlyMonthIncomeStartsSameCalendarMonthAndReplacesPreviousForSameMonth() {
        ManageBillingCyclesService service = new ManageBillingCyclesService(new InMemoryBillingCyclePort());

        service.mark("tx-nov-27", LocalDate.of(2026, 11, 27));
        BillingCycleStart replaced = service.mark("tx-dic-02", LocalDate.of(2026, 12, 2));

        assertEquals("2026-12", replaced.yearMonth());
        assertEquals("tx-dic-02", replaced.transactionKey());
        assertEquals(1, service.list().size());

        service.remove("2026-12");
        assertTrue(service.list().isEmpty());
    }

    @Test
    void rejectsInvalidInputs() {
        ManageBillingCyclesService service = new ManageBillingCyclesService(new InMemoryBillingCyclePort());

        assertThrows(IllegalArgumentException.class, () -> service.mark(" ", LocalDate.of(2026, 11, 28)));
        assertThrows(IllegalArgumentException.class, () -> service.mark("tx-1", null));
        assertThrows(IllegalArgumentException.class, () -> service.remove("invalid"));
    }
}
