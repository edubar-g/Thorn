package com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest;

import com.edubarg.personalbank.personalbank.application.port.input.GetAllTransactionsUseCase;
import com.edubarg.personalbank.personalbank.application.port.input.SyncAccountDataUseCase;
import com.edubarg.personalbank.personalbank.application.port.input.StartConnectionAuthorizationUseCase;
import com.edubarg.personalbank.personalbank.application.port.input.ConnectAccountsUseCase;
import com.edubarg.personalbank.personalbank.application.port.input.GetAccountsUseCase;
import com.edubarg.personalbank.personalbank.application.port.input.GetAccountTransactionsUseCase;
import com.edubarg.personalbank.personalbank.application.port.input.MarkInternalTransferUseCase;
import com.edubarg.personalbank.personalbank.application.port.input.UpdateAccountDisplayNameUseCase;
import com.edubarg.personalbank.personalbank.domain.model.*;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.AccountDisplayNameRequest;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.AccountResponse;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.ConnectionCodeRequest;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.ConnectionAuthorizationRequest;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.ConnectionAuthorizationResponse;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.ConnectionResponse;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.InternalTransferRequest;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.dto.TransactionPageResponse;
import com.edubarg.personalbank.personalbank.infrastructure.adapter.input.rest.mapper.PersonalBankRestMapper;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PersonalBankController {
    private final StartConnectionAuthorizationUseCase startAuthorization;
    private final ConnectAccountsUseCase connectAccounts;
    private final GetAccountsUseCase getAccounts;
    private final GetAccountTransactionsUseCase getTransactions;
    private final GetAllTransactionsUseCase getAllTransactions;
    private final PersonalBankRestMapper mapper;
    private final SyncAccountDataUseCase syncAccountData;
    private final UpdateAccountDisplayNameUseCase updateAccountDisplayName;
    private final MarkInternalTransferUseCase markInternalTransfer;

    @PostMapping("/connections/authorization")
    public ConnectionAuthorizationResponse startAuthorization(@RequestBody ConnectionAuthorizationRequest request) {
        return mapper.authorizationDomainToResponse(startAuthorization.startAuthorization(mapper.connectionAuthorizationRequestToDomain(request)));
    }

    @PostMapping("/connections")
    @ResponseStatus(HttpStatus.CREATED)
    public ConnectionResponse connect(@RequestBody ConnectionCodeRequest request) {
        return mapper.connectionDomainToResponse(connectAccounts.connect(request.code()));
    }

    @GetMapping("/accounts")
    public List<AccountResponse> accounts() {
        return mapper.accountSummaryDomainListToResponseList(getAccounts.accounts());
    }

    @PostMapping("/accounts/{accountId}/sync")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void synchronize(@PathVariable UUID accountId) {
        syncAccountData.synchronize(accountId);
    }

    @PutMapping("/accounts/{accountId}/display-name")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updateDisplayName(
            @PathVariable UUID accountId,
            @RequestBody AccountDisplayNameRequest request) {
        updateAccountDisplayName.updateDisplayName(accountId, request.displayName());
    }

    @GetMapping("/accounts/{accountId}/transactions")
    public TransactionPageResponse transactions(
            @PathVariable UUID accountId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo,
            @RequestParam(required = false) String continuationKey,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String strategy) {
        TransactionQuery query = new TransactionQuery(dateFrom, dateTo, continuationKey, status, strategy);
        return mapper.transactionPageDomainToResponse(getTransactions.transactions(accountId, query));
    }

    @GetMapping("/transactions")
    public TransactionPageResponse transactions(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo,
            @RequestParam(required = false) String continuationKey,
            @RequestParam(required = false) String status) {
        TransactionQuery query = new TransactionQuery(dateFrom, dateTo, continuationKey, status, null);
        return mapper.transactionPageDomainToResponse(getAllTransactions.transactions(query));
    }

    @PutMapping("/transactions/internal-transfers")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void setInternalTransfer(@RequestBody InternalTransferRequest request) {
        markInternalTransfer.setInternalTransfer(request.transactionKey(), request.internalTransfer());
    }
}
