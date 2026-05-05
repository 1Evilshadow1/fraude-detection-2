package com.example.ProjetSpring.models;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Entité JPA pour persister les rapports de fraude en base MySQL.
 * Stocke le résultat JSON complet + les métadonnées.
 */
@Entity
@Table(name = "rapport")
public class Rapport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "examen_id", nullable = false)
    private Examen examen;

    @Column(name = "date_analyse", nullable = false)
    private LocalDateTime dateAnalyse;

    @Column(name = "nombre_copies")
    private int nombreCopies;

    @Column(name = "nombre_paires")
    private int nombrePaires;

    @Column(name = "nombre_paires_a_risque")
    private int nombrePairesARisque;

    @Column(name = "similarite_maximale")
    private int similariteMaximale;

    @Column(name = "resultats_json", columnDefinition = "LONGTEXT")
    private String resultatsJson;

    @Column(name = "statut")
    private String statut; // "EN_COURS", "TERMINE", "ERREUR"

    public Rapport() {
        this.dateAnalyse = LocalDateTime.now();
        this.statut = "EN_COURS";
    }

    // ── Getters & Setters ─────────────────────────────────────────────────────

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Examen getExamen() { return examen; }
    public void setExamen(Examen examen) { this.examen = examen; }

    public LocalDateTime getDateAnalyse() { return dateAnalyse; }
    public void setDateAnalyse(LocalDateTime dateAnalyse) { this.dateAnalyse = dateAnalyse; }

    public int getNombreCopies() { return nombreCopies; }
    public void setNombreCopies(int nombreCopies) { this.nombreCopies = nombreCopies; }

    public int getNombrePaires() { return nombrePaires; }
    public void setNombrePaires(int nombrePaires) { this.nombrePaires = nombrePaires; }

    public int getNombrePairesARisque() { return nombrePairesARisque; }
    public void setNombrePairesARisque(int nombrePairesARisque) { this.nombrePairesARisque = nombrePairesARisque; }

    public int getSimilariteMaximale() { return similariteMaximale; }
    public void setSimilariteMaximale(int similariteMaximale) { this.similariteMaximale = similariteMaximale; }

    public String getResultatsJson() { return resultatsJson; }
    public void setResultatsJson(String resultatsJson) { this.resultatsJson = resultatsJson; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
}