package com.edubarg.personalbank.planning;

import com.edubarg.personalbank.planning.application.port.output.BillingCyclePort;
import com.edubarg.personalbank.planning.application.port.output.PlanningBankingReadPort;
import com.edubarg.personalbank.planning.application.usecase.ManageBillingCyclesService;
import com.edubarg.personalbank.planning.domain.model.BillingCycleStart;
import com.edubarg.personalbank.planning.domain.model.ExpenseSnapshot;
import com.edubarg.personalbank.planning.domain.model.LinkedAccountSnapshot;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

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

    private static class StubBankingPort implements PlanningBankingReadPort {
        private final Map<String, BigDecimal> incomes;

        StubBankingPort(Map<String, BigDecimal> incomes) {
            this.incomes = incomes;
        }

        @Override
        public Map<UUID, LinkedAccountSnapshot> findConnectedAccounts() {
            return Map.of();
        }

        @Override
        public List<ExpenseSnapshot> findExpenses(LocalDate dateFrom, LocalDate dateTo) {
            return List.of();
        }

        @Override
        public Optional<BigDecimal> findIncomeAmount(String transactionKey, LocalDate date) {
            return Optional.ofNullable(incomes.get(transactionKey + "@" + date));
        }
    }

    @Test
    void lateMonthIncomeAbove1500StartsNextCalendarMonthCycle() {
        ManageBillingCyclesService service = new ManageBillingCyclesService(
                new InMemoryBillingCyclePort(),
                new StubBankingPort(Map.of(
                        "tx-nomina-nov@2026-11-28", new BigDecimal("2100.00"),
                        "tx-nomina-dic@2026-12-27", new BigDecimal("1800.00"))));

        BillingCycleStart decCycle = service.mark("tx-nomina-nov", LocalDate.of(2026, 11, 28));
        BillingCycleStart janCycle = service.mark("tx-nomina-dic", LocalDate.of(2026, 12, 27));

        assertEquals("2026-12", decCycle.yearMonth());
        assertEquals(LocalDate.of(2026, 11, 28), decCycle.startDate());
        assertEquals("2027-01", janCycle.yearMonth());
        assertEquals(2, service.list().size());
    }

    @Test
    void earlyMonthIncomeStartsSameCalendarMonthAndReplacesPreviousForSameMonth() {
        ManageBillingCyclesService service = new ManageBillingCyclesService(
                new InMemoryBillingCyclePort(),
                new StubBankingPort(Map.of(
                        "tx-nov-27@2026-11-27", new BigDecimal("1600.00"),
                        "tx-dic-02@2026-12-02", new BigDecimal("1750.00"))));

        service.mark("tx-nov-27", LocalDate.of(2026, 11, 27));
        BillingCycleStart replaced = service.mark("tx-dic-02", LocalDate.of(2026, 12, 2));

        assertEquals("2026-12", replaced.yearMonth());
        assertEquals("tx-dic-02", replaced.transactionKey());
        assertEquals(1, service.list().size());

        service.remove("2026-12");
        assertTrue(service.list().isEmpty());
    }

    @Test
    void rejectsIncomesAtOrBelow1500AndUnknownOrInvalidInputs() {
        ManageBillingCyclesService service = new ManageBillingCyclesService(
                new InMemoryBillingCyclePort(),
                new StubBankingPort(Map.of(
                        "tx-exact-1500@2026-11-28", new BigDecimal("1500.00"),
                        "tx-small@2026-11-28", new BigDecimal("450.00"))));

        assertThrows(ResponseStatusException.class, () -> service.mark("tx-exact-1500", LocalDate.of(2026, 11, 28)));
        assertThrows(ResponseStatusException.class, () -> service.mark("tx-small", LocalDate.of(2026, 11, 28)));
        assertThrows(ResponseStatusException.class, () -> service.mark("tx-missing", LocalDate.of(2026, 11, 28)));
        assertThrows(ResponseStatusException.class, () -> service.mark(" ", LocalDate.of(2026, 11, 28)));
        assertThrows(ResponseStatusException.class, () -> service.mark("tx-1", null));
        assertThrows(ResponseStatusException.class, () -> service.remove("invalid"));
    }
}
