package com.example.ProjetSpring.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;


@Entity
@Table(name = "copie")
public class Copie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "chemin_fichier")
    private String cheminFichier;

    @Column(name = "date_depot")
    private LocalDateTime dateDepot;

    private Double note;

    @Column(columnDefinition = "TEXT")
    private String contenu;

    @NotNull(message = "L'examen est obligatoire")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "examen_id", nullable = false)
    @JsonIgnoreProperties({"copies", "professeur"})
    private Examen examen;

    @NotNull(message = "L'etudiant est obligatoire")
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "etudiant_id", nullable = false)
    @JsonIgnoreProperties({"copie", "mdp"})
    private Etudiant etudiant;

    public Copie() {
        this.dateDepot = LocalDateTime.now();
    }

    public Copie(String cheminFichier, Examen examen, Etudiant etudiant) {
        this.cheminFichier = cheminFichier;
        this.examen = examen;
        this.etudiant = etudiant;
        this.dateDepot = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCheminFichier() { return cheminFichier; }
    public void setCheminFichier(String cheminFichier) { this.cheminFichier = cheminFichier; }

    public LocalDateTime getDateDepot() { return dateDepot; }
    public void setDateDepot(LocalDateTime dateDepot) { this.dateDepot = dateDepot; }

    public Double getNote() { return note; }
    public void setNote(Double note) { this.note = note; }

    public String getContenu() { return contenu; }
    public void setContenu(String contenu) { this.contenu = contenu; }

    public Examen getExamen() { return examen; }
    public void setExamen(Examen examen) { this.examen = examen; }

    public Etudiant getEtudiant() { return etudiant; }
    public void setEtudiant(Etudiant etudiant) { this.etudiant = etudiant; }
}