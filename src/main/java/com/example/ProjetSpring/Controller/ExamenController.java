package com.example.ProjetSpring.Controller;

import com.example.ProjetSpring.Services.ExamenService;
import com.example.ProjetSpring.models.*;
import com.example.ProjetSpring.models.Examen;
import com.example.ProjetSpring.models.StatutExamen;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/examens")
@CrossOrigin(origins = "*")
public class ExamenController {

    @Autowired
    private ExamenService examenService;

    @PostMapping
    public ResponseEntity<Examen> creerExamen(@RequestBody Map<String, Object> body) {
        String titre = (String) body.get("titre");
        String description = (String) body.get("description");
        String matiere = (String) body.get("matiere");
        String dateExamen = (String) body.get("dateExamen");
        int dureeMinutes = Integer.parseInt(body.get("dureeMinutes").toString());
        Long professeurId = Long.parseLong(body.get("professeurId").toString());

        Examen examen = examenService.creerExamen(
                titre, description, matiere, dateExamen, dureeMinutes, professeurId);
        return ResponseEntity.status(HttpStatus.CREATED).body(examen);
    }

    @GetMapping
    public ResponseEntity<List<Examen>> getTousLesExamens() {
        return ResponseEntity.ok(examenService.getTousLesExamens());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Examen> getExamenById(@PathVariable Long id) {
        return ResponseEntity.ok(examenService.getExamenById(id));
    }

    @GetMapping("/professeur/{profId}")
    public ResponseEntity<List<Examen>> getExamensByProfesseur(@PathVariable Long profId) {
        return ResponseEntity.ok(examenService.getExamensByProfesseur(profId));
    }

    @GetMapping("/{id}/copies")
    public ResponseEntity<List<Copie>> getCopiesExamen(@PathVariable Long id) {
        return ResponseEntity.ok(examenService.getCopiesExamen(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Examen> modifierExamen(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {

        String titre = (String) body.get("titre");
        String description = (String) body.get("description");
        String matiere = (String) body.get("matiere");
        String dateExamen = (String) body.get("dateExamen");
        int dureeMinutes = body.get("dureeMinutes") != null
                ? Integer.parseInt(body.get("dureeMinutes").toString())
                : 0;

        return ResponseEntity.ok(
                examenService.modifierExamen(id, titre, description, matiere, dateExamen, dureeMinutes));
    }

    @PatchMapping("/{id}/statut")
    public ResponseEntity<Examen> changerStatut(
            @PathVariable Long id,
            @RequestParam StatutExamen statut) {
        return ResponseEntity.ok(examenService.changerStatut(id, statut));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> supprimerExamen(@PathVariable Long id) {
        examenService.supprimerExamen(id);
        return ResponseEntity.ok(Map.of("message", "Examen supprime avec succes"));
    }
}