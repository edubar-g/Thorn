package com.edubarg.personalbank.authentication.infrastructure.adapter.input.rest;

import com.edubarg.personalbank.authentication.application.port.input.LoginUseCase;
import com.edubarg.personalbank.authentication.application.port.input.LogoutUseCase;
import com.edubarg.personalbank.authentication.infrastructure.adapter.input.rest.dto.LoginResponse;
import com.edubarg.personalbank.authentication.infrastructure.adapter.input.rest.mapper.AuthenticationRestMapper;
import com.edubarg.personalbank.authentication.infrastructure.adapter.input.rest.dto.LoginRequest;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthenticationController {
    private final LoginUseCase login;
    private final LogoutUseCase logout;
    private final AuthenticationRestMapper mapper;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok().header("Cache-Control", "no-store").header("Pragma", "no-cache")
                .body(mapper.accessTokenDomainToResponse(login.login(request.username(), request.password())));
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(@AuthenticationPrincipal Jwt jwt) {
        logout.logout(UUID.fromString(jwt.getId()), jwt.getSubject());
    }
}
