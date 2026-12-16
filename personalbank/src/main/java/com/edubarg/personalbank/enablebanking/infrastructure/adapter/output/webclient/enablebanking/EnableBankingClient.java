package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking;

import com.edubarg.personalbank.enablebanking.domain.model.BankCustomerContext;
import com.edubarg.personalbank.enablebanking.domain.model.BankTransactionQuery;
import com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto.*;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.util.UriBuilder;
import reactor.core.publisher.Mono;

/** AIS wire client. Each call fetches one provider response; paging remains explicit. */
@RequiredArgsConstructor
public final class EnableBankingClient {
    private final WebClient webClient;
    private final EnableBankingTokenProvider tokens;
    private final Duration timeout;
    private final String banksPath;
    private final String applicationPath;
    private final String authorizationPath;
    private final String sessionsPath;
    private final String sessionPath;
    private final String accountDetailsPath;
    private final String balancesPath;
    private final String transactionsPath;
    private final String transactionDetailsPath;

    public Mono<GetAspspsResponse> banks(String country, String customerType) {
        return execute(webClient.get().uri(builder -> builder.path(banksPath)
                .queryParamIfPresent("country", Optional.ofNullable(country))
                .queryParamIfPresent("psu_type", Optional.ofNullable(customerType))
                .queryParam("service", "AIS").build()), null, GetAspspsResponse.class);
    }

    public Mono<GetApplicationResponse> application() {
        return execute(webClient.get().uri(applicationPath), null, GetApplicationResponse.class);
    }

    public Mono<StartAuthorizationResponse> startAuthorization(StartAuthorizationRequest body) {
        return post(authorizationPath, body, StartAuthorizationResponse.class);
    }

    public Mono<AuthorizeSessionResponse> authorizeSession(String code) {
        return post(sessionsPath, new AuthorizeSessionRequest(code), AuthorizeSessionResponse.class);
    }

    public Mono<GetSessionResponse> session(UUID sessionId) {
        return execute(webClient.get().uri(sessionPath, sessionId), null, GetSessionResponse.class);
    }

    public Mono<Void> closeSession(UUID sessionId, BankCustomerContext customer) {
        return execute(webClient.method(HttpMethod.DELETE).uri(sessionPath, sessionId),
                customer, SuccessResponse.class).then();
    }

    public Mono<AccountResourceResponse> accountDetails(UUID accountId, BankCustomerContext customer) {
        return execute(webClient.get().uri(accountDetailsPath, accountId), customer, AccountResourceResponse.class);
    }

    public Mono<HalBalancesResponse> balances(UUID accountId, BankCustomerContext customer) {
        return execute(webClient.get().uri(balancesPath, accountId), customer, HalBalancesResponse.class);
    }

    public Mono<HalTransactionsResponse> transactions(UUID accountId, BankTransactionQuery query, BankCustomerContext customer) {
        return execute(webClient.get().uri(builder -> {
            UriBuilder uri = builder.path(transactionsPath);
            uri.queryParamIfPresent("date_from", Optional.ofNullable(query.dateFrom()));
            uri.queryParamIfPresent("date_to", Optional.ofNullable(query.dateTo()));
            Map<String, Object> variables = new HashMap<>();
            variables.put("id", accountId);
            if (Objects.nonNull(query.continuationKey())) {
                uri.queryParam("continuation_key", "{continuationKey}");
                variables.put("continuationKey", query.continuationKey());
            }
            uri.queryParamIfPresent("transaction_status", Optional.ofNullable(query.status()));
            uri.queryParamIfPresent("strategy", Optional.ofNullable(query.strategy()));
            return uri.build(variables);
        }), customer, HalTransactionsResponse.class);
    }

    public Mono<TransactionResponse> transactionDetails(UUID accountId, String transactionId, BankCustomerContext customer) {
        return execute(webClient.get().uri(transactionDetailsPath, accountId, transactionId),
                customer, TransactionResponse.class);
    }

    private <T> Mono<T> post(String path, Object body, Class<T> type) {
        return execute(webClient.post().uri(path).contentType(MediaType.APPLICATION_JSON).bodyValue(body), null, type);
    }

    private <T> Mono<T> execute(WebClient.RequestHeadersSpec<?> request, BankCustomerContext customer, Class<T> type) {
        return Mono.defer(() -> request.headers(headers -> {
            headers.setBearerAuth(tokens.token());
            headers.setAccept(java.util.List.of(MediaType.APPLICATION_JSON));
            if (Objects.nonNull(customer)) {
                header(headers, "Psu-Ip-Address", customer.ipAddress());
                header(headers, "Psu-User-Agent", customer.userAgent());
                header(headers, "Psu-Referer", customer.referer());
                header(headers, "Psu-Accept", customer.accept());
                header(headers, "Psu-Accept-Charset", customer.acceptCharset());
                header(headers, "Psu-Accept-Encoding", customer.acceptEncoding());
                header(headers, "Psu-Accept-Language", customer.acceptLanguage());
                header(headers, "Psu-Geo-Location", customer.geoLocation());
            }
        }).retrieve().bodyToMono(type)).timeout(timeout);
    }

    private static void header(HttpHeaders headers, String name, String value) {
        if (Objects.nonNull(value)) {
            headers.set(name, value);
        }
    }
}
