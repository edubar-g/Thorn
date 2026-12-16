package com.edubarg.personalbank.enablebanking.infrastructure.adapter.output.webclient.enablebanking.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDate;
import java.util.List;

/** Wire model from Enable Banking OpenAPI 1.0.0-1c03cf81 (2026-11-26). */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public record TransactionResponse(
        @JsonProperty("entry_reference") String entryReference,
        @JsonProperty("merchant_category_code") String merchantCategoryCode,
        @JsonProperty("transaction_amount") AmountTypeResponse transactionAmount,
        @JsonProperty("creditor") PartyIdentificationResponse creditor,
        @JsonProperty("creditor_account") AccountIdentificationResponse creditorAccount,
        @JsonProperty("creditor_agent") FinancialInstitutionIdentificationResponse creditorAgent,
        @JsonProperty("debtor") PartyIdentificationResponse debtor,
        @JsonProperty("debtor_account") AccountIdentificationResponse debtorAccount,
        @JsonProperty("debtor_agent") FinancialInstitutionIdentificationResponse debtorAgent,
        @JsonProperty("bank_transaction_code") BankTransactionCodeResponse bankTransactionCode,
        @JsonProperty("credit_debit_indicator") String creditDebitIndicator,
        @JsonProperty("status") String status,
        @JsonProperty("booking_date") LocalDate bookingDate,
        @JsonProperty("value_date") LocalDate valueDate,
        @JsonProperty("transaction_date") LocalDate transactionDate,
        @JsonProperty("balance_after_transaction") AmountTypeResponse balanceAfterTransaction,
        @JsonProperty("reference_number") String referenceNumber,
        @JsonProperty("reference_number_schema") String referenceNumberSchema,
        @JsonProperty("remittance_information") List<String> remittanceInformation,
        @JsonProperty("debtor_account_additional_identification") List<GenericIdentificationResponse> debtorAccountAdditionalIdentification,
        @JsonProperty("creditor_account_additional_identification") List<GenericIdentificationResponse> creditorAccountAdditionalIdentification,
        @JsonProperty("exchange_rate") ExchangeRateResponse exchangeRate,
        @JsonProperty("note") String note,
        @JsonProperty("transaction_id") String transactionId
) {
}
