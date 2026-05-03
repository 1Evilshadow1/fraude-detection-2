package com.example.ProjetSpring.Controller;

import com.example.ProjetSpring.Services.CopieService;
import com.example.ProjetSpring.models.Copie;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/copies")
@CrossOrigin(origins = "*")
public class CopieController {

    @Autowired
    private CopieService copieService;

    // POST /api/copies — Déposer une copie
    @PostMapping
    public ResponseEntity<?> deposerCopie(@RequestBody Map<String, Object> body) {
        if (body.get("etudiantId") == null || body.get("examenId") == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "etudiantId et examenId sont obligatoires"));
        }

        try {
            Long etudiantId = Long.parseLong(body.get("etudiantId").toString());
            Long examenId = Long.parseLong(body.get("examenId").toString());
            String contenu = (String) body.get("contenu");
            String cheminFichier = (String) body.get("cheminFichier");

            Copie copie = copieService.deposerCopie(etudiantId, examenId, contenu, cheminFichier);
            return ResponseEntity.status(HttpStatus.CREATED).body(copie);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    // PATCH /api/copies/{id}/note — Noter une copie
    @PatchMapping("/{id}/note")
    public ResponseEntity<Copie> noterCopie(
            @PathVariable Long id,
            @RequestParam Double note) {
        return ResponseEntity.ok(copieService.noterCopie(id, note));
    }

    // GET /api/copies/{id} — Récupérer une copie par ID
    @GetMapping("/{id}")
    public ResponseEntity<Copie> getCopieById(@PathVariable Long id) {
        return ResponseEntity.ok(copieService.getCopieById(id));
    }

    // GET /api/copies/examen/{examenId} — Toutes les copies d'un examen
    @GetMapping("/examen/{examenId}")
    public ResponseEntity<List<Copie>> getCopiesByExamen(@PathVariable Long examenId) {
        return ResponseEntity.ok(copieService.getCopiesByExamen(examenId));
    }
}