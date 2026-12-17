package com.edubarg.personalbank.planning;

import com.edubarg.personalbank.enablebanking.application.port.output.BankAccountInformationPort;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.BalanceRepository;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.PersonalBankRepository;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.TransactionRepository;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.BalanceEntity;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.MoneyEntity;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.PersonalBankEntity;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.TransactionEntity;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.BillingCycleStartRepository;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.BudgetAssignmentRepository;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.BudgetMonthlyLimitRepository;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.BudgetRepository;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.GoalRepository;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.InstallmentRepository;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.RecurringExpenseRepository;
import com.edubarg.personalbank.planning.infrastructure.adapter.output.db.repository.TransactionShareRepository;
import java.math.BigDecimal;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.convention.TestBean;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {"enable-banking.enabled=false"})
@ActiveProfiles("test")
@AutoConfigureMockMvc
@WithMockUser
class PlanningApiTests {
    private static final UUID SAVINGS_ACCOUNT_ID = UUID.fromString("11111111-2222-3333-4444-555555555555");

    @Autowired private MockMvc mvc;
    @Autowired private BudgetRepository budgets;
    @Autowired private BudgetMonthlyLimitRepository budgetMonthlyLimits;
    @Autowired private BudgetAssignmentRepository assignments;
    @Autowired private TransactionShareRepository transactionShares;
    @Autowired private BillingCycleStartRepository billingCycles;
    @Autowired private GoalRepository goals;
    @Autowired private InstallmentRepository installments;
    @Autowired private RecurringExpenseRepository recurringExpenses;
    @Autowired private PersonalBankRepository accounts;
    @Autowired private BalanceRepository balances;
    @Autowired private TransactionRepository transactions;
    @MockitoBean private BankAccountInformationPort provider;
    @TestBean(name = "authenticationSigningKeys", methodName = "generateKeys")
    private KeyPair signingKeys;

    static KeyPair generateKeys() throws Exception {
        KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        return generator.generateKeyPair();
    }

    @BeforeEach
    void clean() {
        assignments.deleteAll();
        transactionShares.deleteAll();
        billingCycles.deleteAll();
        budgetMonthlyLimits.deleteAll();
        budgets.deleteAll();
        goals.deleteAll();
        installments.deleteAll();
        recurringExpenses.deleteAll();
        transactions.deleteAll();
        balances.deleteAll();
        accounts.deleteAll();
    }

    @Test
    void budgetsTrackAssignedExpensesOnlyAndIgnoreIncome() throws Exception {
        accounts.save(PersonalBankEntity.builder().identificationHash("acc-1").id(SAVINGS_ACCOUNT_ID)
                .bankName("ING").iban("ES7614650100951729141147").currency("EUR").build());
        transactions.saveAll(List.of(
                TransactionEntity.builder().accountIdentificationHash("acc-1").entryReference("tx-food-1")
                        .bookingDate(LocalDate.parse("2026-12-05")).status("BOOK").creditDebitIndicator("DBIT")
                        .money(MoneyEntity.builder().amount(new BigDecimal("45.50")).currency("EUR").build())
                        .creditorName("Mercadona").build(),
                TransactionEntity.builder().accountIdentificationHash("acc-1").entryReference("tx-income-1")
                        .bookingDate(LocalDate.parse("2026-12-06")).status("BOOK").creditDebitIndicator("CRDT")
                        .money(MoneyEntity.builder().amount(new BigDecimal("500.00")).currency("EUR").build())
                        .creditorName("Nomina").build()));

        MvcResult created = mvc.perform(post("/api/budgets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Alimentación","emoji":"🍲","limitAmount":225.00,"currency":"EUR"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Alimentación"))
                .andReturn();

        String body = created.getResponse().getContentAsString();
        String budgetId = body.replaceAll(".*\"id\"\\s*:\\s*\"([^\"]+)\".*", "$1");

        mvc.perform(put("/api/budgets/assignments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"transactionKey\":\"tx-food-1\",\"budgetId\":\"" + budgetId + "\"}"))
                .andExpect(status().isNoContent());

        mvc.perform(put("/api/budgets/assignments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"transactionKey\":\"tx-income-1\",\"budgetId\":\"" + budgetId + "\"}"))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/budgets").param("dateFrom", "2026-12-01").param("dateTo", "2026-12-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].spentAmount").value(45.5));

        mvc.perform(get("/api/budgets/assignments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$['tx-food-1']").value(budgetId));
    }

    @Test
    void goalsResolveLinkedAccountLiveBalance() throws Exception {
        accounts.save(PersonalBankEntity.builder().identificationHash("acc-savings").id(SAVINGS_ACCOUNT_ID)
                .bankName("ING").iban("ES7614650100951729141147").currency("EUR").build());
        balances.save(BalanceEntity.builder().accountIdentificationHash("acc-savings").type("ITAV")
                .money(MoneyEntity.builder().amount(new BigDecimal("4895.38")).currency("EUR").build()).build());

        mvc.perform(post("/api/goals")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Fondo de Emergencia\",\"emoji\":\"shield-check\",\"currentAmount\":0,\"targetAmount\":6000,\"currency\":\"EUR\",\"linkedAccountId\":\"" + SAVINGS_ACCOUNT_ID + "\",\"targetDate\":\"Octubre 2027\"}"))
                .andExpect(status().isCreated());

        mvc.perform(get("/api/goals"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].effectiveCurrentAmount").value(4895.38))
                .andExpect(jsonPath("$[0].linkedAccountLabel").value("ING · •••• 1147"))
                .andExpect(jsonPath("$[0].targetDate").value("Octubre 2027"));
    }

    @Test
    void recurringExpensesCrudWorks() throws Exception {
        MvcResult created = mvc.perform(post("/api/recurring-expenses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Netflix","emoji":"📺","amount":12.99,"currency":"EUR","frequency":"monthly","billingDay":5}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Netflix"))
                .andReturn();

        String id = created.getResponse().getContentAsString().replaceAll(".*\"id\"\\s*:\\s*\"([^\"]+)\".*", "$1");

        mvc.perform(get("/api/recurring-expenses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].billingDay").value(5));

        mvc.perform(delete("/api/recurring-expenses/{id}", id))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/recurring-expenses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void monthlyBudgetsInheritFromPreviousMonthWithoutMutatingPastMonths() throws Exception {
        MvcResult created = mvc.perform(post("/api/budgets")
                        .param("month", "2026-11")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Vivienda","emoji":"home","limitAmount":300.00,"currency":"EUR"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String budgetId = created.getResponse().getContentAsString()
                .replaceAll(".*\"id\"\\s*:\\s*\"([^\"]+)\".*", "$1");

        // Does not exist before creation month
        mvc.perform(get("/api/budgets").param("dateFrom", "2026-10-01").param("dateTo", "2026-10-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());

        // Present in creation month and inherited by next month
        mvc.perform(get("/api/budgets").param("dateFrom", "2026-11-01").param("dateTo", "2026-11-30"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].limitAmount").value(300.0));
        mvc.perform(get("/api/budgets").param("dateFrom", "2026-12-01").param("dateTo", "2026-12-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].limitAmount").value(300.0));

        // Updating December keeps November at 300 and propagates 450 to January
        mvc.perform(put("/api/budgets/{id}", budgetId)
                        .param("month", "2026-12")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Vivienda","emoji":"home","limitAmount":450.00,"currency":"EUR"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.limitAmount").value(450.0));

        mvc.perform(get("/api/budgets").param("dateFrom", "2026-11-01").param("dateTo", "2026-11-30"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].limitAmount").value(300.0));
        mvc.perform(get("/api/budgets").param("dateFrom", "2026-12-01").param("dateTo", "2026-12-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].limitAmount").value(450.0));
        mvc.perform(get("/api/budgets").param("dateFrom", "2027-01-01").param("dateTo", "2027-01-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].limitAmount").value(450.0));

        // Deleting in January preserves December history and hides from January onward
        mvc.perform(delete("/api/budgets/{id}", budgetId).param("month", "2027-01"))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/budgets").param("dateFrom", "2026-12-01").param("dateTo", "2026-12-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].limitAmount").value(450.0));
        mvc.perform(get("/api/budgets").param("dateFrom", "2027-01-01").param("dateTo", "2027-01-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void monthlyLimitComputesRemainingDynamicallyFromMonthlyBudgetsAndAssignedExpensesOnly() throws Exception {
        accounts.save(PersonalBankEntity.builder().identificationHash("acc-limit").id(SAVINGS_ACCOUNT_ID)
                .bankName("BBVA").iban("ES1234").currency("EUR").build());
        transactions.saveAll(List.of(
                TransactionEntity.builder().accountIdentificationHash("acc-limit").entryReference("exp-1")
                        .bookingDate(LocalDate.of(2026, 12, 5)).status("BOOK").creditDebitIndicator("DBIT")
                        .money(MoneyEntity.builder().amount(new BigDecimal("120.50")).currency("EUR").build()).build(),
                TransactionEntity.builder().accountIdentificationHash("acc-limit").entryReference("exp-uncat")
                        .bookingDate(LocalDate.of(2026, 12, 7)).status("BOOK").creditDebitIndicator("DBIT")
                        .money(MoneyEntity.builder().amount(new BigDecimal("29.50")).currency("EUR").build()).build(),
                TransactionEntity.builder().accountIdentificationHash("acc-limit").entryReference("inc-1")
                        .bookingDate(LocalDate.of(2026, 12, 6)).status("BOOK").creditDebitIndicator("CRDT")
                        .money(MoneyEntity.builder().amount(new BigDecimal("1500.00")).currency("EUR").build()).build()));

        // Without budgets, limitAmount and remainingAmount are null and spentAmount is 0
        mvc.perform(get("/api/monthly-limit")
                        .param("dateFrom", "2026-12-01")
                        .param("dateTo", "2026-12-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.limitAmount").isEmpty())
                .andExpect(jsonPath("$.spentAmount").value(0))
                .andExpect(jsonPath("$.remainingAmount").isEmpty());

        MvcResult createdHome = mvc.perform(post("/api/budgets")
                        .param("month", "2026-12")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Vivienda","emoji":"home","limitAmount":500.00,"currency":"EUR"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String homeBudgetId = createdHome.getResponse().getContentAsString()
                .replaceAll(".*\"id\"\\s*:\\s*\"([^\"]+)\".*", "$1");

        mvc.perform(post("/api/budgets")
                        .param("month", "2026-12")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Alimentación","emoji":"utensils","limitAmount":350.00,"currency":"EUR"}
                                """))
                .andExpect(status().isCreated());

        mvc.perform(put("/api/budgets/assignments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"transactionKey\":\"exp-1\",\"budgetId\":\"" + homeBudgetId + "\"}"))
                .andExpect(status().isNoContent());

        // Sum of budgets (850.00) minus assigned expenses only (120.50; ignores unassigned 29.50) = 729.50
        mvc.perform(get("/api/monthly-limit")
                        .param("dateFrom", "2026-12-01")
                        .param("dateTo", "2026-12-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.limitAmount").value(850.0))
                .andExpect(jsonPath("$.spentAmount").value(120.5))
                .andExpect(jsonPath("$.remainingAmount").value(729.5))
                .andExpect(jsonPath("$.currency").value("EUR"));

        // Setting "Mi parte" (40.00) on exp-1 reduces budgeted spent to 40.00 and raises remaining to 810.00
        mvc.perform(put("/api/budgets/shares")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"transactionKey\":\"exp-1\",\"amount\":40.00}"))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/budgets/shares"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$['exp-1']").value(40.0));

        mvc.perform(get("/api/monthly-limit")
                        .param("dateFrom", "2026-12-01")
                        .param("dateTo", "2026-12-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.spentAmount").value(40.0))
                .andExpect(jsonPath("$.remainingAmount").value(810.0));
    }

    @Test
    void installmentsCrudComputesMonthlyAndRemainingAmounts() throws Exception {
        MvcResult created = mvc.perform(post("/api/installments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"MacBook Air","emoji":"laptop","totalAmount":540.00,"totalInstallments":12,"paidInstallments":6,"billingDay":5,"currency":"EUR"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("MacBook Air"))
                .andExpect(jsonPath("$.monthlyAmount").value(45.0))
                .andExpect(jsonPath("$.remainingAmount").value(270.0))
                .andReturn();

        String id = created.getResponse().getContentAsString().replaceAll(".*\"id\"\\s*:\\s*\"([^\"]+)\".*", "$1");

        mvc.perform(put("/api/installments/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"MacBook Air","emoji":"laptop","totalAmount":540.00,"totalInstallments":12,"paidInstallments":8,"billingDay":5,"currency":"EUR"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paidInstallments").value(8))
                .andExpect(jsonPath("$.remainingAmount").value(180.0));

        mvc.perform(get("/api/installments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].monthlyAmount").value(45.0));

        mvc.perform(delete("/api/installments/{id}", id))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/installments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void billingCyclesCanBeMarkedListedAndRemoved() throws Exception {
        accounts.save(PersonalBankEntity.builder().identificationHash("acc-cycle").id(SAVINGS_ACCOUNT_ID)
                .bankName("ING").iban("ES7614650100951729141147").currency("EUR").build());
        transactions.saveAll(List.of(
                TransactionEntity.builder().accountIdentificationHash("acc-cycle").entryReference("tx-nomina-nov")
                        .bookingDate(LocalDate.parse("2026-11-28")).status("BOOK").creditDebitIndicator("CRDT")
                        .money(MoneyEntity.builder().amount(new BigDecimal("1850.00")).currency("EUR").build())
                        .creditorName("Empresa").build(),
                TransactionEntity.builder().accountIdentificationHash("acc-cycle").entryReference("tx-bizum-small")
                        .bookingDate(LocalDate.parse("2026-11-28")).status("BOOK").creditDebitIndicator("CRDT")
                        .money(MoneyEntity.builder().amount(new BigDecimal("1500.00")).currency("EUR").build())
                        .creditorName("Bizum").build()));

        mvc.perform(put("/api/billing-cycles")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"transactionKey":"tx-bizum-small","startDate":"2026-11-28"}
                                """))
                .andExpect(status().isBadRequest());

        mvc.perform(put("/api/billing-cycles")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"transactionKey":"tx-nomina-nov","startDate":"2026-11-28"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.yearMonth").value("2026-12"))
                .andExpect(jsonPath("$.startDate").value("2026-11-28"))
                .andExpect(jsonPath("$.transactionKey").value("tx-nomina-nov"));

        mvc.perform(get("/api/billing-cycles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].yearMonth").value("2026-12"));

        mvc.perform(delete("/api/billing-cycles/2026-12"))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/billing-cycles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    @WithAnonymousUser
    void planningEndpointsRequireAuthentication() throws Exception {
        mvc.perform(get("/api/budgets")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/goals")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/recurring-expenses")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/installments")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/monthly-limit")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/billing-cycles")).andExpect(status().isUnauthorized());
    }
}
