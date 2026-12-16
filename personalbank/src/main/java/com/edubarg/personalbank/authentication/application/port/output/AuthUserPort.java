package com.edubarg.personalbank.authentication.application.port.output;

import com.edubarg.personalbank.authentication.domain.model.AuthUser;
import java.util.Optional;

public interface AuthUserPort {
    Optional<AuthUser> find(String username);
}
