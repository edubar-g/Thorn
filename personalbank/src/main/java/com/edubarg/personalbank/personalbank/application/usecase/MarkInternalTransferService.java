package com.edubarg.personalbank.personalbank.application.usecase;

import com.edubarg.personalbank.personalbank.application.port.input.MarkInternalTransferUseCase;
import com.edubarg.personalbank.personalbank.application.port.output.PersonalBankPort;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class MarkInternalTransferService implements MarkInternalTransferUseCase {
    private final PersonalBankPort personalBank;

    @Override
    public void setInternalTransfer(String transactionKey, boolean internalTransfer) {
        if (!StringUtils.hasText(transactionKey)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "transactionKey is required");
        }
        String key = transactionKey.trim();
        if (internalTransfer) {
            personalBank.markInternalTransfer(key);
        } else {
            personalBank.unmarkInternalTransfer(key);
        }
    }
}
