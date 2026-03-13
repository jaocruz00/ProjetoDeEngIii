package br.com.projetodeengiii.controller;

import br.com.projetodeengiii.model.LoginRequest;
import br.com.projetodeengiii.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        if (!authService.authenticate(request)) {
            return ResponseEntity.status(401).body(Map.of("message", "Email ou senha incorretos"));
        }
        return ResponseEntity.ok(Map.of("email", request.email(), "role", request.role()));
    }
}
