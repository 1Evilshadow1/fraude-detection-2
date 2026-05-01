package com.example.ProjetSpring.repository;

import com.example.ProjetSpring.models.Copie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CopieRepository extends JpaRepository<Copie, Long> {
    List<Copie> findByExamenId(Long examenId);
    List<Copie> findByEtudiantId(Long etudiantId);
}
