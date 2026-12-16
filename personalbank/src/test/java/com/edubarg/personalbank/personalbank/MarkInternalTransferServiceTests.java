package com.edubarg.personalbank.personalbank;

import com.edubarg.personalbank.personalbank.application.port.output.PersonalBankPort;
import com.edubarg.personalbank.personalbank.application.usecase.MarkInternalTransferService;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

class MarkInternalTransferServiceTests {

    @Test
    void marksAndUnmarksTrimmedKey() {
        PersonalBankPort port = mock(PersonalBankPort.class);
        MarkInternalTransferService service = new MarkInternalTransferService(port);

        service.setInternalTransfer("  tx-123  ", true);
        verify(port).markInternalTransfer("tx-123");

        service.setInternalTransfer("  tx-123  ", false);
        verify(port).unmarkInternalTransfer("tx-123");
    }

    @Test
    void rejectsBlankTransactionKey() {
        PersonalBankPort port = mock(PersonalBankPort.class);
        MarkInternalTransferService service = new MarkInternalTransferService(port);

        assertThrows(ResponseStatusException.class, () -> service.setInternalTransfer("   ", true));
        verifyNoInteractions(port);
    }
}
