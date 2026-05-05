package com.example.ProjetSpring.models;

import java.time.LocalDateTime;
import java.util.List;

/**
 * DTO représentant le rapport complet de détection de fraude
 * pour un examen donné. Sauvegardé en base via Rapport (entity).
 */
public class RapportDTO {

    private Long examenId;
    private String titreExamen;
    private LocalDateTime dateAnalyse;
    private int nombreCopiesAnalysees;
    private int nombrePairesComparees;
    private int nombrePairesArisque;          // score >= 70
    private int similariteMaximale;
    private List<ResultatPaireDTO> resultats;

    public RapportDTO() {
        this.dateAnalyse = LocalDateTime.now();
    }

    // ── Getters & Setters ─────────────────────────────────────────────────────

    public Long getExamenId() { return examenId; }
    public void setExamenId(Long examenId) { this.examenId = examenId; }

    public String getTitreExamen() { return titreExamen; }
    public void setTitreExamen(String titreExamen) { this.titreExamen = titreExamen; }

    public LocalDateTime getDateAnalyse() { return dateAnalyse; }
    public void setDateAnalyse(LocalDateTime dateAnalyse) { this.dateAnalyse = dateAnalyse; }

    public int getNombreCopiesAnalysees() { return nombreCopiesAnalysees; }
    public void setNombreCopiesAnalysees(int nombreCopiesAnalysees) { this.nombreCopiesAnalysees = nombreCopiesAnalysees; }

    public int getNombrePairesComparees() { return nombrePairesComparees; }
    public void setNombrePairesComparees(int nombrePairesComparees) { this.nombrePairesComparees = nombrePairesComparees; }

    public int getNombrePairesArisque() { return nombrePairesArisque; }
    public void setNombrePairesArisque(int nombrePairesArisque) { this.nombrePairesArisque = nombrePairesArisque; }

    public int getSimilariteMaximale() { return similariteMaximale; }
    public void setSimilariteMaximale(int similariteMaximale) { this.similariteMaximale = similariteMaximale; }

    public List<ResultatPaireDTO> getResultats() { return resultats; }
    public void setResultats(List<ResultatPaireDTO> resultats) { this.resultats = resultats; }
}
