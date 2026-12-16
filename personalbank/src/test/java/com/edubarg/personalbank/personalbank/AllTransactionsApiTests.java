package com.edubarg.personalbank.personalbank;

import com.edubarg.personalbank.enablebanking.application.port.output.BankAccountInformationPort;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.InternalTransferMarkRepository;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.PersonalBankRepository;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.TransactionRepository;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.MoneyEntity;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.PersonalBankEntity;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.TransactionEntity;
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

import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {"enable-banking.enabled=false", "personal-bank.transactions-page-size=2"})
@ActiveProfiles("test")
@AutoConfigureMockMvc
@WithMockUser
class AllTransactionsApiTests {
    private static final UUID FIRST_ACCOUNT = UUID.fromString("aebde208-885d-491b-80a2-61a8e314fa17");
    private static final UUID SECOND_ACCOUNT = UUID.fromString("53877296-a952-4425-9e08-d6ecc9e91906");

    @Autowired private MockMvc mvc;
    @Autowired private PersonalBankRepository accounts;
    @Autowired private TransactionRepository transactions;
    @Autowired private InternalTransferMarkRepository internalTransferMarks;
    @MockitoBean private BankAccountInformationPort provider;
    @TestBean(name = "authenticationSigningKeys", methodName = "generateKeys")
    private KeyPair signingKeys;

    static KeyPair generateKeys() throws Exception {
        KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        return generator.generateKeyPair();
    }

    @BeforeEach
    void clearDatabase() {
        internalTransferMarks.deleteAll();
        transactions.deleteAll();
        accounts.deleteAll();
    }

    @Test
    void combinesAccountsWithGlobalOrderingPaginationAndSharedResponse() throws Exception {
        seedTransactions();
        mvc.perform(get("/api/transactions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transactions.length()").value(2))
                .andExpect(jsonPath("$.transactions[0].length()").value(13))
                .andExpect(jsonPath("$.transactions[0].entryReference").value("newest"))
                .andExpect(jsonPath("$.transactions[0].accountName").value("First Custom"))
                .andExpect(jsonPath("$.transactions[0].bankName").value("First Bank"))
                .andExpect(jsonPath("$.transactions[0].money.amount").value(123.45))
                .andExpect(jsonPath("$.transactions[0].money.currency").value("EUR"))
                .andExpect(jsonPath("$.transactions[0].creditDebitIndicator").value("DBIT"))
                .andExpect(jsonPath("$.transactions[0].status").value("BOOK"))
                .andExpect(jsonPath("$.transactions[0].bookingDate").value("2026-11-27"))
                .andExpect(jsonPath("$.transactions[0].valueDate").value("2026-11-27"))
                .andExpect(jsonPath("$.transactions[0].transactionDate").value("2026-11-27"))
                .andExpect(jsonPath("$.transactions[0].creditorName").value("Shop"))
                .andExpect(jsonPath("$.transactions[0].remittanceInformation[0]").value("newest"))
                .andExpect(jsonPath("$.transactions[0].remittanceInformation[1]").value("description"))
                .andExpect(jsonPath("$.transactions[0].balanceAfterTransaction.amount").value(1250.75))
                .andExpect(jsonPath("$.transactions[0].balanceAfterTransaction.currency").value("EUR"))
                .andExpect(jsonPath("$.transactions[1].entryReference").value("second"))
                .andExpect(jsonPath("$.continuationKey").value("1"));
        mvc.perform(get("/api/transactions").param("continuationKey", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transactions[0].entryReference").value("older"))
                .andExpect(jsonPath("$.transactions[1].entryReference").value("pending"))
                .andExpect(jsonPath("$.continuationKey").value("2"));
        mvc.perform(get("/api/transactions").param("continuationKey", "2"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.transactions.length()").value(1))
                .andExpect(jsonPath("$.transactions[0].entryReference").value("outside"))
                .andExpect(jsonPath("$.continuationKey").isEmpty());
        verifyNoInteractions(provider);
    }

    @Test
    void filtersAllAccountsBeforeApplyingPaginationAndPreservesAccountEndpoint() throws Exception {
        seedTransactions();
        mvc.perform(get("/api/transactions").param("dateFrom", "2026-11-01")
                        .param("dateTo", "2026-11-27").param("status", "BOOK"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.transactions.length()").value(2))
                .andExpect(jsonPath("$.continuationKey").value("1"));
        mvc.perform(get("/api/transactions").param("dateFrom", "2026-11-01")
                        .param("dateTo", "2026-11-27").param("status", "BOOK").param("continuationKey", "1"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.transactions.length()").value(1))
                .andExpect(jsonPath("$.transactions[0].entryReference").value("older"))
                .andExpect(jsonPath("$.continuationKey").isEmpty());
        mvc.perform(get("/api/accounts/{id}/transactions", SECOND_ACCOUNT))
                .andExpect(status().isOk()).andExpect(jsonPath("$.transactions.length()").value(2))
                .andExpect(jsonPath("$.transactions[0].entryReference").value("second"))
                .andExpect(jsonPath("$.transactions[0].length()").value(13))
                .andExpect(jsonPath("$.transactions[0].accountName").value("Second Bank"))
                .andExpect(jsonPath("$.transactions[0].bankName").value("Second Bank"))
                .andExpect(jsonPath("$.transactions[0].money.amount").value(123.45))
                .andExpect(jsonPath("$.transactions[0].creditDebitIndicator").value("DBIT"))
                .andExpect(jsonPath("$.transactions[0].status").value("BOOK"))
                .andExpect(jsonPath("$.transactions[0].bookingDate").value("2026-11-26"))
                .andExpect(jsonPath("$.transactions[0].valueDate").value("2026-11-26"))
                .andExpect(jsonPath("$.transactions[0].transactionDate").value("2026-11-26"))
                .andExpect(jsonPath("$.transactions[0].remittanceInformation[0]").value("second"))
                .andExpect(jsonPath("$.transactions[0].balanceAfterTransaction.amount").value(1250.75))
                .andExpect(jsonPath("$.transactions[0].creditorIban").doesNotExist())
                .andExpect(jsonPath("$.transactions[0].debtorIban").doesNotExist())
                .andExpect(jsonPath("$.transactions[0].creditorName").value("Shop"))
                .andExpect(jsonPath("$.transactions[1].entryReference").value("pending"));
        verifyNoInteractions(provider);
    }

    @Test
    void emptyDatabaseReturnsEmptyPage() throws Exception {
        mvc.perform(get("/api/transactions")).andExpect(status().isOk())
                .andExpect(jsonPath("$.transactions").isEmpty()).andExpect(jsonPath("$.continuationKey").isEmpty());
        verifyNoInteractions(provider);
    }

    @Test
    void ignoresTransactionsWithoutLinkedAccountAndRetainsTransactionsAfterReauthorization() throws Exception {
        seedTransactions();
        UUID renewedId = UUID.randomUUID();
        PersonalBankEntity account = accounts.findById("first-hash").orElseThrow();
        account.setId(renewedId);
        accounts.save(account);
        mvc.perform(get("/api/transactions").param("dateFrom", "2026-11-27"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.transactions.length()").value(1))
                                .andExpect(jsonPath("$.transactions[0].entryReference").value("newest"));
        verifyNoInteractions(provider);
    }

    @Test
    void stripsTxtMarkerFromUnicajaCreditorAndRemittanceLines() throws Exception {
        accounts.save(PersonalBankEntity.builder().identificationHash("unicaja-hash").id(FIRST_ACCOUNT)
                .bankName("Unicaja").iban("ES-UNICAJA").build());
        transactions.save(TransactionEntity.builder()
                .accountIdentificationHash("unicaja-hash")
                .entryReference("unicaja-1")
                .bookingDate(LocalDate.of(2026, 12, 10))
                .status("BOOK")
                .creditDebitIndicator("DBIT")
                .money(MoneyEntity.builder().amount(new BigDecimal("29.80")).currency("EUR").build())
                .creditorName("/TXT/DRUNI MP")
                .remittanceInformation(List.of("/TXT/DRUNI MP", "/txt/ Compra /TXT/ presencial", "/TXT/"))
                .build());

        mvc.perform(get("/api/transactions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transactions[0].creditorName").value("DRUNI MP"))
                .andExpect(jsonPath("$.transactions[0].remittanceInformation.length()").value(2))
                .andExpect(jsonPath("$.transactions[0].remittanceInformation[0]").value("DRUNI MP"))
                .andExpect(jsonPath("$.transactions[0].remittanceInformation[1]").value("Compra presencial"));

        mvc.perform(get("/api/accounts/{id}/transactions", FIRST_ACCOUNT))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transactions[0].creditorName").value("DRUNI MP"))
                .andExpect(jsonPath("$.transactions[0].remittanceInformation[0]").value("DRUNI MP"));
    }

    @Test
    void marksAndUnmarksInternalTransfersManually() throws Exception {
        accounts.save(PersonalBankEntity.builder().identificationHash("unicaja-hash").id(FIRST_ACCOUNT)
                .bankName("Unicaja").iban("ES11 2222 3333 4444").build());
        transactions.saveAll(List.of(
                TransactionEntity.builder().accountIdentificationHash("unicaja-hash").entryReference("tx-trf-out")
                        .bookingDate(LocalDate.of(2026, 12, 10)).status("BOOK").creditDebitIndicator("DBIT")
                        .money(MoneyEntity.builder().amount(new BigDecimal("250.00")).currency("EUR").build())
                        .creditorName("Revolut").build(),
                TransactionEntity.builder().accountIdentificationHash("unicaja-hash").entryReference("tx-coffee")
                        .bookingDate(LocalDate.of(2026, 12, 9)).status("BOOK").creditDebitIndicator("DBIT")
                        .money(MoneyEntity.builder().amount(new BigDecimal("3.50")).currency("EUR").build())
                        .creditorName("Cafe").build()));

        mvc.perform(put("/api/transactions/internal-transfers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"transactionKey\":\"tx-trf-out\",\"internalTransfer\":true}"))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/transactions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transactions[0].entryReference").value("tx-trf-out"))
                .andExpect(jsonPath("$.transactions[0].internalTransfer").value(true))
                .andExpect(jsonPath("$.transactions[1].entryReference").value("tx-coffee"))
                .andExpect(jsonPath("$.transactions[1].internalTransfer").value(false));

        mvc.perform(put("/api/transactions/internal-transfers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"transactionKey\":\"tx-trf-out\",\"internalTransfer\":false}"))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/transactions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transactions[0].internalTransfer").value(false));
    }

    @Test
    @WithAnonymousUser
    void requiresAuthentication() throws Exception {
        mvc.perform(get("/api/transactions")).andExpect(status().isUnauthorized());
        verifyNoInteractions(provider);
    }

    private void seedTransactions() {
        accounts.saveAll(List.of(
                PersonalBankEntity.builder().identificationHash("first-hash").id(FIRST_ACCOUNT)
                        .bankName("First Bank").displayName("First Custom").iban("ES-FIRST").build(),
                PersonalBankEntity.builder().identificationHash("second-hash").id(SECOND_ACCOUNT)
                        .bankName("Second Bank").iban("ES-SECOND").build()));
        transactions.saveAll(List.of(
                transaction("first-hash", "newest", "2026-11-27", "BOOK"),
                transaction("second-hash", "second", "2026-11-26", "BOOK"),
                transaction("first-hash", "older", "2026-11-25", "BOOK"),
                transaction("second-hash", "pending", "2026-11-24", "PDNG"),
                transaction("first-hash", "outside", "2026-10-01", "BOOK"),
                transaction("unlinked-hash", "orphan", "2026-11-28", "BOOK")));
    }

    private TransactionEntity transaction(String accountHash, String reference, String date, String status) {
        return TransactionEntity.builder().accountIdentificationHash(accountHash).entryReference(reference)
                .bookingDate(LocalDate.parse(date)).valueDate(LocalDate.parse(date)).transactionDate(LocalDate.parse(date)).status(status).creditDebitIndicator("DBIT")
                .money(MoneyEntity.builder().amount(new BigDecimal("123.45")).currency("EUR").build())
                .creditorName("Shop").creditorIban("ES-CREDITOR").debtorName("Sender").debtorIban("ES-DEBTOR")
                .balanceAfterTransaction(MoneyEntity.builder().amount(new BigDecimal("1250.75")).currency("EUR").build())
                .merchantCategoryCode("5411").note("User note").remittanceInformation(List.of(reference, "description")).build();
    }
}
