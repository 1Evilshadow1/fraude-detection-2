package com.example.ProjetSpring.Controller;

import com.example.ProjetSpring.Services.CopieService;
import com.example.ProjetSpring.models.Copie;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/copies")
@CrossOrigin(origins = "*")
public class CopieController {

    @Autowired
    private CopieService copieService;

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<?> deposerCopie(
            @RequestParam("etudiantId") Long etudiantId,
            @RequestParam("examenId") Long examenId,
            @RequestParam("fichier") MultipartFile fichier) {
        try {
            Copie copie = copieService.deposerCopie(etudiantId, examenId, fichier);
            return ResponseEntity.status(HttpStatus.CREATED).body(copie);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors du dépôt : " + e.getMessage()));
        }
    }

    @PatchMapping("/{id}/note")
    public ResponseEntity<Copie> noterCopie(
            @PathVariable Long id,
            @RequestParam Double note) {
        return ResponseEntity.ok(copieService.noterCopie(id, note));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Copie> getCopieById(@PathVariable Long id) {
        return ResponseEntity.ok(copieService.getCopieById(id));
    }

    @GetMapping("/examen/{examenId}")
    public ResponseEntity<List<Copie>> getCopiesByExamen(@PathVariable Long examenId) {
        return ResponseEntity.ok(copieService.getCopiesByExamen(examenId));
    }
}
