package com.edubarg.personalbank.personalbank.application.port.input;

import com.edubarg.personalbank.personalbank.domain.model.Connection;

public interface ConnectAccountsUseCase {
    Connection connect(String code);
}
