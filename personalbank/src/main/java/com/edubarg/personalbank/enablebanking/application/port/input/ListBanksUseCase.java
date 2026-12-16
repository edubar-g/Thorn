package com.edubarg.personalbank.enablebanking.application.port.input;

import com.edubarg.personalbank.enablebanking.domain.model.Bank;
import java.util.List;

public interface ListBanksUseCase {
    List<Bank> banks(String country, String customerType);
}
