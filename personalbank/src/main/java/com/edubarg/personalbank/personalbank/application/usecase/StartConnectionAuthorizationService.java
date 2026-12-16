package com.edubarg.personalbank.personalbank.application.usecase;

import com.edubarg.personalbank.personalbank.application.port.input.StartConnectionAuthorizationUseCase;
import com.edubarg.personalbank.personalbank.application.port.output.ConnectedBankingPort;
import com.edubarg.personalbank.personalbank.domain.model.Authorization;
import com.edubarg.personalbank.personalbank.domain.model.ConnectionRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class StartConnectionAuthorizationService implements StartConnectionAuthorizationUseCase {
    private final ConnectedBankingPort banking;

    @Override
    public Authorization startAuthorization(ConnectionRequest request) {
        return banking.startAuthorization(request);
    }
}
