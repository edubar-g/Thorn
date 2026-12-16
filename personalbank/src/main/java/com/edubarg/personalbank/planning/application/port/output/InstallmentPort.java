package com.edubarg.personalbank.planning.application.port.output;

import com.edubarg.personalbank.planning.domain.model.Installment;
import java.util.List;
import java.util.UUID;

public interface InstallmentPort {
    List<Installment> findAll();
    Installment save(Installment installment);
    boolean exists(UUID id);
    void delete(UUID id);
}
