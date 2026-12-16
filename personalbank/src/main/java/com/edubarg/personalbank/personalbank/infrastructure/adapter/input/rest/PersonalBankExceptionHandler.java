package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest;

import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Slf4j
@RestControllerAdvice
@RequiredArgsConstructor
public class PersonalBankExceptionHandler {
    private static final List<String> UPSTREAM_MESSAGE_FIELDS = List.of("message", "detail", "error");

    private final ObjectMapper objectMapper;

    @ExceptionHandler(WebClientResponseException.class)
    public ProblemDetail handleProviderError(WebClientResponseException ex) {
        int upstreamStatus = ex.getStatusCode().value();
        String upstreamBody = ex.getResponseBodyAsString();
        String requestInfo = ex.getRequest() != null
                ? ex.getRequest().getMethod() + " " + ex.getRequest().getURI()
                : "unknown";

        log.warn("Enable Banking API error [{}] status={} body={}", requestInfo, upstreamStatus, upstreamBody);

        HttpStatusCode clientStatus = resolveClientStatus(upstreamStatus);
        String upstreamMessage = extractMessage(upstreamBody);

        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                clientStatus,
                buildDetail(upstreamStatus, upstreamMessage, ex.getStatusText()));
        problem.setTitle(resolveTitle(upstreamStatus));
        problem.setProperty("upstreamStatus", upstreamStatus);
        if (upstreamBody != null && !upstreamBody.isBlank()) {
            problem.setProperty("upstreamBody", upstreamBody);
        }
        return problem;
    }

    private HttpStatusCode resolveClientStatus(int upstreamStatus) {
        return switch (upstreamStatus) {
            case 400 -> HttpStatus.BAD_REQUEST;
            case 404 -> HttpStatus.NOT_FOUND;
            case 422 -> HttpStatusCode.valueOf(422);
            case 429 -> HttpStatus.TOO_MANY_REQUESTS;
            default -> HttpStatus.BAD_GATEWAY;
        };
    }

    private String resolveTitle(int upstreamStatus) {
        return switch (upstreamStatus) {
            case 429 -> "Límite de consultas bancarias alcanzado";
            case 400, 422 -> "Solicitud rechazada por el proveedor bancario";
            default -> "Error al comunicarse con el proveedor bancario";
        };
    }

    private String buildDetail(int upstreamStatus, String upstreamMessage, String fallbackStatusText) {
        if (upstreamStatus == 429) {
            String base = "El banco ha alcanzado el límite temporal de consultas Open Banking (PSD2). Inténtalo más tarde.";
            return upstreamMessage != null ? base + " (" + upstreamMessage + ")" : base;
        }
        if (upstreamMessage != null) {
            return upstreamMessage;
        }
        return fallbackStatusText != null && !fallbackStatusText.isBlank()
                ? fallbackStatusText
                : "Error del proveedor bancario (HTTP " + upstreamStatus + ").";
    }

    private String extractMessage(String body) {
        if (body == null || body.isBlank()) {
            return null;
        }
        try {
            JsonNode root = objectMapper.readTree(body);
            if (root != null && root.isObject()) {
                for (String field : UPSTREAM_MESSAGE_FIELDS) {
                    JsonNode node = root.get(field);
                    if (node != null && node.isString() && !node.asString().isBlank()) {
                        return node.asString();
                    }
                }
            }
        } catch (RuntimeException ignored) {
            // Fall through to trimmed plain-text response body.
        }
        String trimmed = body.trim();
        return trimmed.length() > 300 ? trimmed.substring(0, 300) + "..." : trimmed;
    }
}
