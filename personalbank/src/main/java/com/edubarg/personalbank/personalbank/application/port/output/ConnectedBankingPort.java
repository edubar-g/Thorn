package com.edubarg.personalbank.personalbank.application.port.output;

import com.edubarg.personalbank.personalbank.domain.model.*;
import java.util.List;
import java.util.UUID;

public interface ConnectedBankingPort {
    Authorization startAuthorization(ConnectionRequest request);
    Connection connect(String code);
    List<Balance> balances(UUID accountId);
    TransactionPage transactions(UUID accountId, TransactionQuery query);
}
