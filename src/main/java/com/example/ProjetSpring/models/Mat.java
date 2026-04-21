package com.example.ProjetSpring.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name="Mat_Tab")
public class Mat{
    @Id
    @Column(name="id")
    private Long id ;
    @Column(name="Titre")
    private String Titre;
    @Column(name="ClassName")
    private String ClassName;
    @Column(name="NbrH")
    private int NbrH;
    
    @ManyToOne
    private Prof p1;
}
