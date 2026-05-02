package com.example.ProjetSpring.repository;

import com.example.ProjetSpring.models.Rapport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RapportRepository extends JpaRepository<Rapport, Long> {

    /** Tous les rapports pour un examen donné */
    List<Rapport> findByExamenId(Long examenId);

    /** Le rapport le plus récent pour un examen */
    Optional<Rapport> findTopByExamenIdOrderByDateAnalyseDesc(Long examenId);
}
