package com.edubarg.personalbank;

import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.EnableBankingTokenProvider;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.convention.TestBean;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest
@ActiveProfiles("test")
class PersonalbankApplicationTests {

    @TestBean(name = "authenticationSigningKeys", methodName = "generateKeys")
    private KeyPair signingKeys;

    @MockitoBean(name = "enableBankingTokenProvider", enforceOverride = true)
    private EnableBankingTokenProvider tokenProvider;

    static KeyPair generateKeys() throws Exception {
        KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        return generator.generateKeyPair();
    }

    @Test
    void contextLoads() {
    }

}
