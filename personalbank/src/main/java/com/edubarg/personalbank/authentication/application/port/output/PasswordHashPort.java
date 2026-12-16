package com.edubarg.personalbank.authentication.application.port.output;



public interface PasswordHashPort {
    boolean matches(String password, String hash);
}
