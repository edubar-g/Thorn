package com.edubarg.personalbank.personalbank.application.port.input;

public interface MarkInternalTransferUseCase {
    void setInternalTransfer(String transactionKey, boolean internalTransfer);
}
