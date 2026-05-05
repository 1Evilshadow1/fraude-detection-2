package com.example.ProjetSpring.Controller;

import com.example.ProjetSpring.models.Prof;
import com.example.ProjetSpring.models.Role;
import com.example.ProjetSpring.models.User;
import com.example.ProjetSpring.repository.UserRepository;
import com.example.ProjetSpring.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UserRepository userRepository, JwtUtil jwtUtil, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        User user = userRepository.findByEmail(request.email()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Email ou mot de passe incorrect"));
        }

        boolean passwordMatch = false;
        try {
            passwordMatch = passwordEncoder.matches(request.password(), user.getMdp());
        } catch (Exception ignored) {
        }
        if (!passwordMatch) {
            passwordMatch = request.password().equals(user.getMdp());
        }

        if (!passwordMatch) {
            return ResponseEntity.status(401).body(Map.of("error", "Email ou mot de passe incorrect"));
        }

        if (!user.isActif()) {
            return ResponseEntity.status(403).body(Map.of("error", "Compte désactivé"));
        }

        Role expectedRole = mapFrontendRole(request.role());
        if (expectedRole != null && user.getRole() != expectedRole) {
            return ResponseEntity.status(403).body(Map.of("error", "Rôle non autorisé pour ce compte"));
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole().name());

        return ResponseEntity.ok(Map.of("token", token, "user", buildUserResponse(user)));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(Map.of("error", "Utilisateur non trouvé"));
        }
        return ResponseEntity.ok(buildUserResponse(user));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok(Map.of("message", "Déconnexion réussie"));
    }

    private Map<String, Object> buildUserResponse(User user) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", user.getId());
        map.put("nom", user.getNom());
        map.put("prenom", user.getPrenom());
        map.put("email", user.getEmail());
        map.put("role", user.getRole().name());
        if (user instanceof Prof prof) {
            map.put("departement", prof.getDepartement());
            map.put("gradeAcademique", prof.getGradeAcademique());
        }
        return map;
    }

    private Role mapFrontendRole(String frontendRole) {
        if (frontendRole == null) return null;
        return switch (frontendRole.toLowerCase()) {
            case "admin" -> Role.ADMIN;
            case "enseignant" -> Role.PROFESSEUR;
            default -> null;
        };
    }

    public record LoginRequest(String email, String password, String role) {}
}
