package com.example.ProjetSpring.repository;

import com.example.ProjetSpring.models.Examen;
import com.example.ProjetSpring.models.StatutExamen;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ExamenRepository extends JpaRepository<Examen, Long> {

    List<Examen> findByProfesseurId(Long professeurId);

    List<Examen> findByStatut(StatutExamen statut);

    List<Examen> findByMatiere(String matiere);
}