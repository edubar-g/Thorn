package com.edubarg.personalbank.personalbank.domain.service;

import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import org.springframework.util.StringUtils;

public final class InternalTransferDetector {
    private InternalTransferDetector() {
    }

    public static String normalizeIban(String rawIban) {
        if (!StringUtils.hasText(rawIban)) {
            return null;
        }
        String normalized = rawIban.replaceAll("\\s+", "").toUpperCase(Locale.ROOT);
        return normalized.isEmpty() ? null : normalized;
    }

    public static boolean isInternalTransferByIban(
            String accountIban,
            String creditorIban,
            String debtorIban,
            Set<String> normalizedOwnedIbans) {
        if (Objects.isNull(normalizedOwnedIbans) || normalizedOwnedIbans.isEmpty()) {
            return false;
        }
        String ownAccount = normalizeIban(accountIban);
        return isOtherOwnedIban(creditorIban, ownAccount, normalizedOwnedIbans)
                || isOtherOwnedIban(debtorIban, ownAccount, normalizedOwnedIbans);
    }

    private static boolean isOtherOwnedIban(String rawCounterpartyIban, String ownAccountIban, Set<String> ownedIbans) {
        String counterparty = normalizeIban(rawCounterpartyIban);
        if (Objects.isNull(counterparty) || !ownedIbans.contains(counterparty)) {
            return false;
        }
        return !counterparty.equals(ownAccountIban);
    }
}
