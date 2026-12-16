package com.edubarg.personalbank.personalbank.application.usecase;

import com.edubarg.personalbank.personalbank.application.port.input.UpdateAccountDisplayNameUseCase;
import com.edubarg.personalbank.personalbank.application.port.output.PersonalBankPort;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class UpdateAccountDisplayNameService implements UpdateAccountDisplayNameUseCase {
    private static final int MAX_DISPLAY_NAME_LENGTH = 120;

    private final PersonalBankPort accounts;

    @Override
    public void updateDisplayName(UUID accountId, String displayName) {
        String normalized = StringUtils.hasText(displayName) ? displayName.trim() : null;
        if (normalized != null && normalized.length() > MAX_DISPLAY_NAME_LENGTH) {
            normalized = normalized.substring(0, MAX_DISPLAY_NAME_LENGTH);
        }
        accounts.updateDisplayName(accountId, normalized);
    }
}
