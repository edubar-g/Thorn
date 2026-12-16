package com.edubarg.personalbank.personalbank.domain.model;

import java.util.List;

public record AccountSummary(
        ConnectedAccount account, List<Balance> balances, AccountSyncQuota syncQuota
) {
}
