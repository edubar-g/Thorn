package com.edubarg.personalbank.planning.application.port.input;

import com.edubarg.personalbank.planning.domain.model.Installment;
import java.util.List;
import java.util.UUID;

public interface ManageInstallmentsUseCase {
    List<Installment> list();
    Installment create(Installment installment);
    Installment update(UUID id, Installment installment);
    void delete(UUID id);
}
