package com.example.ProjetSpring.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "examen")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Examen {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le titre est obligatoire")
    @Column(nullable = false)
    private String titre;

    private String description;

    @NotBlank(message = "La matiere est obligatoire")
    private String matiere;

    @Column(name = "date_creation")
    private LocalDate dateCreation;

    @NotNull(message = "La date d examen est obligatoire")
    @Column(name = "date_examen")
    private LocalDate dateExamen;

    @Min(value = 1, message = "La duree doit etre au moins 1 minute")
    @Column(name = "duree_minutes")
    private int dureeMinutes;

    @Enumerated(EnumType.STRING)
    private StatutExamen statut = StatutExamen.BROUILLON;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "professeur_id")
    private Prof professeur;
   
   
    @JsonIgnore
    @OneToMany(mappedBy = "examen", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Copie> copies = new ArrayList<>();

    public Examen() {}

    public Examen(String titre, String description, String matiere,
                  LocalDate dateExamen, int dureeMinutes, Prof professeur) {
        this.titre = titre;
        this.description = description;
        this.matiere = matiere;
        this.dateExamen = dateExamen;
        this.dureeMinutes = dureeMinutes;
        this.professeur = professeur;
        this.dateCreation = LocalDate.now();
        this.statut = StatutExamen.BROUILLON;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getMatiere() { return matiere; }
    public void setMatiere(String matiere) { this.matiere = matiere; }

    public LocalDate getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDate dateCreation) { this.dateCreation = dateCreation; }

    public LocalDate getDateExamen() { return dateExamen; }
    public void setDateExamen(LocalDate dateExamen) { this.dateExamen = dateExamen; }

    public int getDureeMinutes() { return dureeMinutes; }
    public void setDureeMinutes(int dureeMinutes) { this.dureeMinutes = dureeMinutes; }

    public StatutExamen getStatut() { return statut; }
    public void setStatut(StatutExamen statut) { this.statut = statut; }

    public Prof getProfesseur() { return professeur; }
    public void setProfesseur(Prof professeur) { this.professeur = professeur; }

    public List<Copie> getCopies() { return copies; }
    public void setCopies(List<Copie> copies) { this.copies = copies; }
}