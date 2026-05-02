package com.example.ProjetSpring.Controller;

import com.example.ProjetSpring.Services.AnalyseService;
import com.example.ProjetSpring.models.Rapport;
import com.example.ProjetSpring.models.RapportDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Expose les endpoints REST liés à la détection de fraude.
 *
 * POST /api/analyses/examen/{examenId}   → Lance l'analyse IA
 * GET  /api/analyses/examen/{examenId}   → Liste les rapports d'un examen
 * GET  /api/analyses/examen/{examenId}/dernier → Dernier rapport
 */
@RestController
@RequestMapping("/api/analyses")
@CrossOrigin(origins = "*")
public class AnalyseController {

    @Autowired
    private AnalyseService analyseService;

    // ── POST /api/analyses/examen/{examenId} ──────────────────────────────────
    /**
     * Lance la détection de fraude pour toutes les copies de l'examen.
     * Appelle le microservice Python Flask en interne.
     */
    @PostMapping("/examen/{examenId}")
    public ResponseEntity<?> lancerAnalyse(@PathVariable Long examenId) {
        try {
            RapportDTO rapport = analyseService.lancerAnalyse(examenId);
            return ResponseEntity.ok(rapport);
        } catch (RuntimeException e) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of("erreur", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("erreur", "Erreur lors de l'analyse IA : " + e.getMessage()));
        }
    }

    // ── GET /api/analyses/examen/{examenId} ───────────────────────────────────
    /** Récupère l'historique de tous les rapports d'un examen */
    @GetMapping("/examen/{examenId}")
    public ResponseEntity<List<Rapport>> getRapports(@PathVariable Long examenId) {
        return ResponseEntity.ok(analyseService.getRapportsParExamen(examenId));
    }

    // ── GET /api/analyses/examen/{examenId}/dernier ───────────────────────────
    /** Récupère uniquement le rapport le plus récent */
    @GetMapping("/examen/{examenId}/dernier")
    public ResponseEntity<?> getDernierRapport(@PathVariable Long examenId) {
        try {
            Rapport rapport = analyseService.getDernierRapport(examenId);
            return ResponseEntity.ok(rapport);
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of("erreur", e.getMessage()));
        }
    }
}
