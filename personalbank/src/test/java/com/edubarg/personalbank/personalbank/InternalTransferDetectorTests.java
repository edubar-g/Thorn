package com.edubarg.personalbank.personalbank;

import com.edubarg.personalbank.personalbank.domain.service.InternalTransferDetector;
import java.util.Set;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class InternalTransferDetectorTests {

    @Test
    void detectsWhenCreditorOrDebtorIbanMatchesAnotherConnectedAccount() {
        Set<String> ownedIbans = Set.of("ES11222233334444", "ES99888877776666");

        assertThat(InternalTransferDetector.isInternalTransferByIban(
                "ES11 2222 3333 4444", "es99 8888 7777 6666", null, ownedIbans)).isTrue();
        assertThat(InternalTransferDetector.isInternalTransferByIban(
                "ES99 8888 7777 6666", null, "ES11222233334444", ownedIbans)).isTrue();
    }

    @Test
    void ignoresExternalIbansAndSameAccountIban() {
        Set<String> ownedIbans = Set.of("ES11222233334444", "ES99888877776666");

        assertThat(InternalTransferDetector.isInternalTransferByIban(
                "ES11222233334444", "ES00000000000000", null, ownedIbans)).isFalse();
        assertThat(InternalTransferDetector.isInternalTransferByIban(
                "ES11222233334444", "ES11222233334444", null, ownedIbans)).isFalse();
        assertThat(InternalTransferDetector.isInternalTransferByIban(
                "ES11222233334444", null, null, ownedIbans)).isFalse();
    }
}
