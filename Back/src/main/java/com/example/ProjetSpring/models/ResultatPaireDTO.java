package com.example.ProjetSpring.models;

import java.util.List;

/**
 * DTO représentant le résultat de comparaison entre deux copies.
 * Reçu depuis le microservice Python Flask.
 */
public class ResultatPaireDTO {

    private String etudiantA;
    private String etudiantB;
    private Long copieAId;
    private Long copieBId;
    private int similarityScore;
    private String niveauRisque;           // ex: "🔴 High"
    private String verdict;
    private List<String> fraudIndicators;
    private List<String> uniqueDifferences;
    private String mostSuspiciousSections;

    public ResultatPaireDTO() {}

    // ── Getters & Setters ─────────────────────────────────────────────────────

    public String getEtudiantA() { return etudiantA; }
    public void setEtudiantA(String etudiantA) { this.etudiantA = etudiantA; }

    public String getEtudiantB() { return etudiantB; }
    public void setEtudiantB(String etudiantB) { this.etudiantB = etudiantB; }

    public Long getCopieAId() { return copieAId; }
    public void setCopieAId(Long copieAId) { this.copieAId = copieAId; }

    public Long getCopieBId() { return copieBId; }
    public void setCopieBId(Long copieBId) { this.copieBId = copieBId; }

    public int getSimilarityScore() { return similarityScore; }
    public void setSimilarityScore(int similarityScore) { this.similarityScore = similarityScore; }

    public String getNiveauRisque() { return niveauRisque; }
    public void setNiveauRisque(String niveauRisque) { this.niveauRisque = niveauRisque; }

    public String getVerdict() { return verdict; }
    public void setVerdict(String verdict) { this.verdict = verdict; }

    public List<String> getFraudIndicators() { return fraudIndicators; }
    public void setFraudIndicators(List<String> fraudIndicators) { this.fraudIndicators = fraudIndicators; }

    public List<String> getUniqueDifferences() { return uniqueDifferences; }
    public void setUniqueDifferences(List<String> uniqueDifferences) { this.uniqueDifferences = uniqueDifferences; }

    public String getMostSuspiciousSections() { return mostSuspiciousSections; }
    public void setMostSuspiciousSections(String mostSuspiciousSections) { this.mostSuspiciousSections = mostSuspiciousSections; }
}
