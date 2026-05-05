package com.example.ProjetSpring.Services;

import com.example.ProjetSpring.models.*;
import com.example.ProjetSpring.repository.CopieRepository;
import com.example.ProjetSpring.repository.ExamenRepository;
import com.example.ProjetSpring.repository.RapportRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

/**
 * Service Spring Boot qui orchestre la détection de fraude :
 *  1. Charge les copies d'un examen depuis MySQL
 *  2. Envoie les chemins de fichiers au microservice Python via POST /analyser
 *  3. Reçoit le JSON de résultats
 *  4. Persiste le rapport en base
 */
@Service
public class AnalyseService {

    /** URL du microservice Python Flask (configurable dans application.properties) */
    @Value("${ia.service.url:http://localhost:5000}")
    private String iaServiceUrl;

    @Autowired
    private CopieRepository copieRepository;

    @Autowired
    private ExamenRepository examenRepository;

    @Autowired
    private RapportRepository rapportRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private final RestTemplate restTemplate = new RestTemplate();

    // ─────────────────────────────────────────────────────────────────────────
    // Point d'entrée principal : lancer l'analyse pour un examen
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Lance la détection de fraude pour toutes les copies d'un examen.
     *
     * @param examenId  ID de l'examen à analyser
     * @return RapportDTO contenant les scores et verdicts
     * @throws Exception si l'examen est introuvable ou si le service IA échoue
     */
    public RapportDTO lancerAnalyse(Long examenId) throws Exception {

        // ── 1. Charger l'examen ───────────────────────────────────────────────
        Examen examen = examenRepository.findById(examenId)
                .orElseThrow(() -> new RuntimeException("Examen introuvable : " + examenId));

        // ── 2. Charger les copies avec leurs étudiants (fetch join) ───────────
        List<Copie> copies = copieRepository.findByExamenIdWithEtudiant(examenId);
        if (copies.size() < 2) {
            throw new RuntimeException("Il faut au moins 2 copies pour comparer (trouvé : " + copies.size() + ")");
        }

        // ── 3. Créer un rapport "EN_COURS" en base ────────────────────────────
        Rapport rapport = new Rapport();
        rapport.setExamen(examen);
        rapport.setNombreCopies(copies.size());
        rapport.setStatut("EN_COURS");
        rapport = rapportRepository.save(rapport);

        try {
            // ── 4. Construire le payload JSON pour Python ─────────────────────
            List<Map<String, String>> copiesPayload = new ArrayList<>();
            for (Copie c : copies) {
                Map<String, String> entry = new HashMap<>();
                entry.put("copie_id",    String.valueOf(c.getId()));
                entry.put("etudiant_id", String.valueOf(c.getEtudiant().getId()));
                entry.put("nom",         c.getEtudiant().getNom() + " " + c.getEtudiant().getPrenom());
                entry.put("chemin",      c.getCheminFichier() != null ? c.getCheminFichier().replace("\\", "/") : "");
                entry.put("contenu",     c.getContenu() != null ? c.getContenu() : "");
                copiesPayload.add(entry);
            }

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("examen_id",   examenId);
            requestBody.put("examen_titre", examen.getTitre());
            requestBody.put("copies",      copiesPayload);

            // ── 5. Appel POST vers Python Flask ───────────────────────────────
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            ResponseEntity<RapportDTO> response = restTemplate.exchange(
                    iaServiceUrl + "/analyser",
                    HttpMethod.POST,
                    request,
                    RapportDTO.class
            );

            RapportDTO rapportDTO = response.getBody();
            if (rapportDTO == null) {
                throw new RuntimeException("Réponse vide du microservice IA");
            }

            // ── 6. Persister le résultat en base ──────────────────────────────
            String json = objectMapper.writeValueAsString(rapportDTO.getResultats());
            rapport.setResultatsJson(json);
            rapport.setNombrePaires(rapportDTO.getNombrePairesComparees());
            rapport.setNombrePairesARisque(rapportDTO.getNombrePairesArisque());
            rapport.setSimilariteMaximale(rapportDTO.getSimilariteMaximale());
            rapport.setStatut("TERMINE");
            rapportRepository.save(rapport);

            // Enrichir le DTO avec les infos locales
            rapportDTO.setExamenId(examenId);
            rapportDTO.setTitreExamen(examen.getTitre());
            rapportDTO.setNombreCopiesAnalysees(copies.size());

            return rapportDTO;

        } catch (Exception e) {
            // Marquer le rapport comme en erreur
            rapport.setStatut("ERREUR");
            rapportRepository.save(rapport);
            throw e;
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Récupérer le dernier rapport d'un examen
    // ─────────────────────────────────────────────────────────────────────────

    public Rapport getDernierRapport(Long examenId) {
        return rapportRepository.findTopByExamenIdOrderByDateAnalyseDesc(examenId)
                .orElseThrow(() -> new RuntimeException("Aucun rapport trouvé pour l'examen " + examenId));
    }

    public List<Rapport> getRapportsParExamen(Long examenId) {
        return rapportRepository.findByExamenId(examenId);
    }
}
