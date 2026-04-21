package com.example.ProjetSpring.repository;

import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import com.example.ProjetSpring.models.Etudiant;

@Repository
public interface EtudiantRepository extends CrudRepository<Etudiant,Long> {

}
