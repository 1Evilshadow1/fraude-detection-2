package com.example.ProjetSpring.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.util.*;

@Entity
@Data
@EqualsAndHashCode(callSuper = true)
@Table(name="Professeur_TAB")
public class Prof extends User{
    @NotBlank
    @Column(name="Departement")
    private String departement;
    @Column(name="Matiere")
    private List<String> matiere;
    @NotBlank
    @Column(name="Grade")
    private String gradeAcademique;
    
}
