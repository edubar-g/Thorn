package com.edubarg.personalbank.personalbank;

import com.edubarg.personalbank.enablebanking.application.port.output.BankAccountInformationPort;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.PersonalBankRepository;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.output.db.repository.entity.PersonalBankEntity;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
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

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {"enable-banking.enabled=false"})
@ActiveProfiles("test")
@AutoConfigureMockMvc
@WithMockUser
class PersonalBankExceptionHandlerTests {
    private static final UUID ACCOUNT_ID = UUID.fromString("26b7cf3a-f5be-4fb4-bc26-83a3d2c18ce3");

    @Autowired private MockMvc mvc;
    @Autowired private PersonalBankRepository accounts;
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
        accounts.deleteAll();
    }

    @Test
    void returnsProblemDetailWithUpstreamMessageOnBadRequest() throws Exception {
        String upstreamJson = "{\"message\":\"Invalid ASPSP name\",\"code\":400}";
        when(provider.startAuthorization(any())).thenThrow(WebClientResponseException.create(
                400, "Bad Request", HttpHeaders.EMPTY, upstreamJson.getBytes(StandardCharsets.UTF_8), StandardCharsets.UTF_8));

        mvc.perform(post("/api/connections/authorization")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bankName\":\"Unknown\",\"bankCountry\":\"ES\",\"redirectUrl\":\"https://localhost:5173/callback\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.detail").value("Invalid ASPSP name"))
                .andExpect(jsonPath("$.upstreamStatus").value(400))
                .andExpect(jsonPath("$.upstreamBody").value(upstreamJson));
    }

    @Test
    void returnsTooManyRequestsOnProviderRateLimit() throws Exception {
        accounts.save(PersonalBankEntity.builder()
                .identificationHash("rate-limited-hash")
                .id(ACCOUNT_ID)
                .bankName("Test Bank")
                .iban("ES001234")
                .build());
        String upstreamJson = "{\"message\":\"Daily limit reached\"}";
        when(provider.balances(eq(ACCOUNT_ID), any())).thenThrow(WebClientResponseException.create(
                429, "Too Many Requests", HttpHeaders.EMPTY, upstreamJson.getBytes(StandardCharsets.UTF_8), StandardCharsets.UTF_8));

        mvc.perform(post("/api/accounts/{id}/sync", ACCOUNT_ID))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.status").value(429))
                .andExpect(jsonPath("$.detail").value(containsString("límite temporal de consultas")))
                .andExpect(jsonPath("$.detail").value(containsString("Daily limit reached")))
                .andExpect(jsonPath("$.upstreamStatus").value(429));
    }

    @Test
    void mapsUpstreamUnauthorizedToBadGatewayToAvoidClientLogout() throws Exception {
        when(provider.startAuthorization(any())).thenThrow(WebClientResponseException.create(
                401, "Unauthorized", HttpHeaders.EMPTY, "{\"message\":\"JWT expired\"}".getBytes(StandardCharsets.UTF_8), StandardCharsets.UTF_8));

        mvc.perform(post("/api/connections/authorization")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bankName\":\"BBVA\",\"bankCountry\":\"ES\",\"redirectUrl\":\"https://localhost:5173/callback\"}"))
                .andExpect(status().isBadGateway())
                .andExpect(jsonPath("$.status").value(502))
                .andExpect(jsonPath("$.detail").value("JWT expired"))
                .andExpect(jsonPath("$.upstreamStatus").value(401));
    }
}
