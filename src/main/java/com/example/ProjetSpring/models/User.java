package com.example.ProjetSpring.models;


import java.io.Serializable;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.Table;
import lombok.Data;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;


@Data
@Entity
@Table(name="User_TAB")
@Inheritance(strategy = InheritanceType.TABLE_PER_CLASS)
public  class  User implements Serializable{
    @Id
    @Column(name="id")
    @GeneratedValue(strategy =GenerationType.TABLE)
    private Long id;

    @NotBlank
    @Column(name="name")
    private String nom;
    @NotBlank
    @Column(name="prename")
    private String prenom;
    @Email
    @Column(name="email")
    private String email;
    @NotNull
    @Column(name="Password")
    private String mdp;

    @Column(name="Role")
    @Enumerated(EnumType.STRING)
    private Role role;
    
    @Column(name="Date")
    private LocalDateTime DateCreation;
    @NotBlank
    @Column(name="Actif")
    private boolean actif;
    
    
}
