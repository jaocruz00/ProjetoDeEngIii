package br.com.projetodeengiii.service;

import br.com.projetodeengiii.model.LoginRequest;
import br.com.projetodeengiii.model.UserRole;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    public boolean authenticate(LoginRequest request) {
        if (request.role() == null) {
            return false;
        }
        if (request.role() == UserRole.SUPERIOR) {
            return "admin123".equals(request.password());
        }
        return "coord123".equals(request.password());
    }
}
