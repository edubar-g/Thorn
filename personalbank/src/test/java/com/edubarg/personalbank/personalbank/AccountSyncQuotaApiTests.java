package com.edubarg.personalbank.personalbank;

import com.edubarg.personalbank.enablebanking.application.port.output.BankAccountInformationPort;
import com.edubarg.personalbank.enablebanking.domain.model.BankTransactionPage;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.AccountSyncQuotaRepository;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.BalanceRepository;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.PersonalBankRepository;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.TransactionRepository;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.AccountSyncQuotaEntity;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.PersonalBankEntity;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.convention.TestBean;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {"enable-banking.enabled=false"})
@ActiveProfiles("test")
@AutoConfigureMockMvc
@WithMockUser
class AccountSyncQuotaApiTests {
    private static final UUID ACCOUNT_ID = UUID.fromString("33333333-4444-5555-6666-777777777777");
    private static final String ACCOUNT_HASH = "quota-account-hash";

    @Autowired private MockMvc mvc;
    @Autowired private PersonalBankRepository accounts;
    @Autowired private BalanceRepository balances;
    @Autowired private TransactionRepository transactions;
    @Autowired private AccountSyncQuotaRepository syncQuotas;
    @MockitoBean private BankAccountInformationPort provider;
    @TestBean(name = "authenticationSigningKeys", methodName = "generateKeys")
    private KeyPair signingKeys;

    static KeyPair generateKeys() throws Exception {
        KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        return generator.generateKeyPair();
    }

    @BeforeEach
    void setup() {
        syncQuotas.deleteAll();
        transactions.deleteAll();
        balances.deleteAll();
        accounts.deleteAll();
        accounts.save(PersonalBankEntity.builder()
                .identificationHash(ACCOUNT_HASH)
                .id(ACCOUNT_ID)
                .bankName("BBVA")
                .iban("ES001234567890")
                .build());
    }

    @Test
    void tracksWindowFromFirstSyncAndDecrementsRemainingQuota() throws Exception {
        when(provider.balances(eq(ACCOUNT_ID), any())).thenReturn(List.of());
        when(provider.transactions(eq(ACCOUNT_ID), any(), any()))
                .thenReturn(new BankTransactionPage(List.of(), null));

        mvc.perform(get("/api/accounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].syncQuota.maxSyncs").value(4))
                .andExpect(jsonPath("$[0].syncQuota.remainingSyncs").value(4))
                .andExpect(jsonPath("$[0].syncQuota.windowStartedAt").isEmpty())
                .andExpect(jsonPath("$[0].syncQuota.windowResetAt").isEmpty());

        mvc.perform(post("/api/accounts/{id}/sync", ACCOUNT_ID))
                .andExpect(status().isNoContent());

        AccountSyncQuotaEntity afterFirst = syncQuotas.findById(ACCOUNT_HASH).orElseThrow();
        assertThat(afterFirst.getRemainingSyncs()).isEqualTo(3);
        assertThat(afterFirst.getWindowStartedAt()).isNotNull();
        assertThat(afterFirst.getWindowResetAt())
                .isEqualTo(afterFirst.getWindowStartedAt().plus(24, ChronoUnit.HOURS));
        assertThat(afterFirst.getLastSyncedAt()).isEqualTo(afterFirst.getWindowStartedAt());

        mvc.perform(post("/api/accounts/{id}/sync", ACCOUNT_ID))
                .andExpect(status().isNoContent());

        AccountSyncQuotaEntity afterSecond = syncQuotas.findById(ACCOUNT_HASH).orElseThrow();
        assertThat(afterSecond.getRemainingSyncs()).isEqualTo(2);
        assertThat(afterSecond.getWindowStartedAt()).isEqualTo(afterFirst.getWindowStartedAt());
        assertThat(afterSecond.getWindowResetAt()).isEqualTo(afterFirst.getWindowResetAt());

        mvc.perform(get("/api/accounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].syncQuota.remainingSyncs").value(2))
                .andExpect(jsonPath("$[0].syncQuota.windowStartedAt").isNotEmpty())
                .andExpect(jsonPath("$[0].syncQuota.windowResetAt").isNotEmpty());
    }

    @Test
    void resetsQuotaAutomaticallyOnceWindowExpires() throws Exception {
        Instant oldStart = Instant.now().minus(25, ChronoUnit.HOURS);
        Instant oldReset = oldStart.plus(24, ChronoUnit.HOURS);
        syncQuotas.save(AccountSyncQuotaEntity.builder()
                .accountIdentificationHash(ACCOUNT_HASH)
                .maxSyncs(4)
                .remainingSyncs(0)
                .windowStartedAt(oldStart)
                .windowResetAt(oldReset)
                .lastSyncedAt(oldStart.plus(1, ChronoUnit.HOURS))
                .build());

        mvc.perform(get("/api/accounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].syncQuota.maxSyncs").value(4))
                .andExpect(jsonPath("$[0].syncQuota.remainingSyncs").value(4))
                .andExpect(jsonPath("$[0].syncQuota.windowStartedAt").isEmpty())
                .andExpect(jsonPath("$[0].syncQuota.windowResetAt").isEmpty())
                .andExpect(jsonPath("$[0].syncQuota.lastSyncedAt").isNotEmpty());
    }

    @Test
    void marksQuotaExhaustedWhenProviderReturnsTooManyRequests() throws Exception {
        HttpHeaders headers = new HttpHeaders();
        headers.add(HttpHeaders.RETRY_AFTER, "3600");
        when(provider.balances(eq(ACCOUNT_ID), any())).thenThrow(WebClientResponseException.create(
                429, "Too Many Requests", headers,
                "{\"message\":\"ASPSP_RATE_LIMIT_EXCEEDED\"}".getBytes(StandardCharsets.UTF_8),
                StandardCharsets.UTF_8));

        mvc.perform(post("/api/accounts/{id}/sync", ACCOUNT_ID))
                .andExpect(status().isTooManyRequests());

        mvc.perform(get("/api/accounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].syncQuota.remainingSyncs").value(0))
                .andExpect(jsonPath("$[0].syncQuota.windowResetAt").isNotEmpty());
    }

    @Test
    void updatesAndClearsAccountDisplayName() throws Exception {
        mvc.perform(put("/api/accounts/{id}/display-name", ACCOUNT_ID)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"displayName\":\"  Nómina BBVA  \"}"))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/accounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].displayName").value("Nómina BBVA"))
                .andExpect(jsonPath("$[0].bankName").value("BBVA"));

        mvc.perform(put("/api/accounts/{id}/display-name", ACCOUNT_ID)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"displayName\":\"   \"}"))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/accounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].displayName").isEmpty());
    }
}
