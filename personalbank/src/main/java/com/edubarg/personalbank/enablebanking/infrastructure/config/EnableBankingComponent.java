package com.edubarg.personalbank.enablebanking.infrastructure.config;

import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.*;
import com.edubarg.personalbank.security.MountedKeys;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.time.Clock;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.convert.DurationStyle;
import org.springframework.context.annotation.Bean;
import org.springframework.http.client.reactive.JdkClientHttpConnector;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

@Component
@ConditionalOnProperty(name = "enable-banking.enabled", havingValue = "true")
public class EnableBankingComponent {
    @Bean
    EnableBankingTokenProvider enableBankingTokenProvider(
            @Value("${enable-banking.application-id}") UUID applicationId,
            @Value("${enable-banking.token-ttl}") String tokenTtl) throws IOException {
        return EnableBankingTokenProvider.create(applicationId,
                MountedKeys.require(MountedKeys.Key.ENABLE_BANKING),
                DurationStyle.detectAndParse(tokenTtl), Clock.systemUTC());
    }

    @Bean
    EnableBankingClient enableBankingClient(WebClient.Builder builder, EnableBankingTokenProvider tokens,
                                           @Value("${enable-banking.base-url}") URI baseUrl,
                                           @Value("${enable-banking.connect-timeout}") String connectTimeout,
                                           @Value("${enable-banking.request-timeout}") String requestTimeout,
                                           @Value("${enable-banking.endpoints.banks}") String banksPath,
                                           @Value("${enable-banking.endpoints.application}") String applicationPath,
                                           @Value("${enable-banking.endpoints.authorization}") String authorizationPath,
                                           @Value("${enable-banking.endpoints.sessions}") String sessionsPath,
                                           @Value("${enable-banking.endpoints.session}") String sessionPath,
                                           @Value("${enable-banking.endpoints.account-details}") String accountDetailsPath,
                                           @Value("${enable-banking.endpoints.balances}") String balancesPath,
                                           @Value("${enable-banking.endpoints.transactions}") String transactionsPath,
                                           @Value("${enable-banking.endpoints.transaction-details}") String transactionDetailsPath) {
        HttpClient http = HttpClient.newBuilder().connectTimeout(DurationStyle.detectAndParse(connectTimeout))
                .followRedirects(HttpClient.Redirect.NEVER).build();
        WebClient webClient = builder.clone().baseUrl(baseUrl.toString())
                .clientConnector(new JdkClientHttpConnector(http))
                .codecs(codecs -> codecs.defaultCodecs().maxInMemorySize(2 * 1024 * 1024)).build();
        return new EnableBankingClient(webClient, tokens, DurationStyle.detectAndParse(requestTimeout),
                banksPath, applicationPath, authorizationPath, sessionsPath, sessionPath,
                accountDetailsPath, balancesPath, transactionsPath, transactionDetailsPath);
    }
}
