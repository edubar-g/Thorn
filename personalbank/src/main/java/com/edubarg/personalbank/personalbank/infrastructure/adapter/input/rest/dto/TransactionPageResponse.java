package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto;

import java.util.List;

public record TransactionPageResponse(List<TransactionResponse> transactions, String continuationKey) {
}
