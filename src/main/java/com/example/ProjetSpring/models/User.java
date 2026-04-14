package com.example.ProjetSpring.models;


import java.io.Serializable;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name="User")
public  class  User implements Serializable{
    @Id
    @Column(name="id")
    private Long id;

    @Column(name="name")
    private String nom;

    @Column(name="prename")
    private String prenom;

    @Column(name="email")
    private String email;

    @Column(name="Password")
    private String mdp;

    @Column(name="Role")
    @Enumerated(EnumType.STRING)
    private Role role;

    @Column(name="Date")
    private LocalDateTime DateCreation;

    @Column(name="Actif")
    private boolean actif;
    
    
}
