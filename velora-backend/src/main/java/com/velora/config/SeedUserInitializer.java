package com.velora.config;

import com.velora.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class SeedUserInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        for (String email : List.of("admin@velora.in", "demo@velora.in")) {
            userRepository.findByEmail(email).ifPresent(user -> {
                if (!passwordEncoder.matches("Velora@2026", user.getPasswordHash())) {
                    user.setPasswordHash(passwordEncoder.encode("Velora@2026"));
                    userRepository.save(user);
                }
            });
        }
    }
}
