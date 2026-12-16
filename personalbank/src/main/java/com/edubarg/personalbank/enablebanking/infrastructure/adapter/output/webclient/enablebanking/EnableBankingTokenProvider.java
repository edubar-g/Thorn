package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.Signature;
import java.security.interfaces.RSAPrivateKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.time.Clock;
import java.time.Duration;
import java.util.Base64;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.SneakyThrows;
import org.springframework.core.io.Resource;

/** Signs application authentication tokens; independent of the user's consent session. */
@RequiredArgsConstructor(access = AccessLevel.PRIVATE)
public final class EnableBankingTokenProvider {
    private final UUID applicationId;
    private final Duration tokenTtl;
    private final Clock clock;
    private final RSAPrivateKey key;

    public static EnableBankingTokenProvider create(UUID applicationId, Resource privateKey, Duration tokenTtl, Clock clock) {
        return new EnableBankingTokenProvider(applicationId, tokenTtl, clock, loadPrivateKey(privateKey));
    }

    @SneakyThrows
    private static RSAPrivateKey loadPrivateKey(Resource resource) {
        try (InputStream input = resource.getInputStream()) {
            String pem = new String(input.readAllBytes(), StandardCharsets.US_ASCII);
            byte[] der = Base64.getDecoder().decode(pem.replace("-----BEGIN PRIVATE KEY-----", "")
                    .replace("-----END PRIVATE KEY-----", "").replaceAll("\\s", ""));
            return (RSAPrivateKey) KeyFactory.getInstance("RSA").generatePrivate(new PKCS8EncodedKeySpec(der));
        }
    }

    @SneakyThrows
    public String token() {
        long issuedAt = clock.instant().getEpochSecond();
        String header = "{\"typ\":\"JWT\",\"alg\":\"RS256\",\"kid\":\"" + applicationId + "\"}";
        String payload = "{\"iss\":\"enablebanking.com\",\"aud\":\"api.enablebanking.com\",\"iat\":"
                + issuedAt + ",\"exp\":" + (issuedAt + tokenTtl.getSeconds()) + "}";
        String input = encode(header.getBytes(StandardCharsets.UTF_8)) + "." + encode(payload.getBytes(StandardCharsets.UTF_8));
        Signature signature = Signature.getInstance("SHA256withRSA");
        signature.initSign(key);
        signature.update(input.getBytes(StandardCharsets.US_ASCII));
        return input + "." + encode(signature.sign());
    }

    private static String encode(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
