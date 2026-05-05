package com.example.ProjetSpring.models;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@Entity
@EqualsAndHashCode(callSuper = true)
@Table(name="Etudiant_TAB")
public class Etudiant extends User {
    @NotBlank
    @Column(name="matricule")
    private String matricule;
    @NotBlank
    @Column(name="groupe")
    private String groupe;
    @NotBlank
    @Column(name="niveau")
    @NotBlank
    private String niveau;
    @NotEmpty
    @Column(name="filiere")
    private String filiere;

    @JsonIgnore
    @OneToMany(mappedBy = "etudiant")
    private List<Copie> copie;
}
