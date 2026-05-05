package com.example.ProjetSpring.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.*;

import com.fasterxml.jackson.annotation.JsonIgnore;


@Entity
@Data
@EqualsAndHashCode(callSuper = true)
@Table(name="Professeur_TAB")
public class Prof extends User {
    @NotBlank
    @Column(name="Departement")
    private String departement;
    @NotBlank
    @Column(name="Grade")
    private String gradeAcademique; 
    @Column(name="Matiere")
    @OneToMany(mappedBy = "p1")
    private List<Mat> lMat;

   
    @OneToMany(mappedBy = "professeur")
    private List<Examen> ex;
    
    
}
