package com.example.ProjetSpring.Services;

import com.example.ProjetSpring.models.*;
import com.example.ProjetSpring.repository.CopieRepository;
import com.example.ProjetSpring.repository.ExamenRepository;
import com.example.ProjetSpring.repository.ProfRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ExamenService {

    @Autowired
    private ExamenRepository examenRepository;

    @Autowired
    private ProfRepository profRepository;

    @Autowired
    private CopieRepository copieRepository;

    public Examen creerExamen(String titre, String description, String matiere,
                               String dateExamen, int dureeMinutes, Long professeurId) {

        Prof prof = profRepository.findProfById(professeurId);

        Examen examen = new Examen();
        examen.setTitre(titre);
        examen.setDescription(description);
        examen.setMatiere(matiere);
        examen.setDateExamen(LocalDate.parse(dateExamen));
        examen.setDureeMinutes(dureeMinutes);
        examen.setProfesseur(prof);
        examen.setDateCreation(LocalDate.now());
        examen.setStatut(StatutExamen.BROUILLON);

        return examenRepository.save(examen);
    }

    public List<Examen> getTousLesExamens() {
        return examenRepository.findAll();
    }

    public Examen getExamenById(Long id) {
        return examenRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Examen introuvable : " + id));
    }

    public List<Examen> getExamensByProfesseur(Long profId) {
        return examenRepository.findByProfesseurId(profId);
    }

    public Examen modifierExamen(Long id, String titre, String description,
                                  String matiere, String dateExamen, int dureeMinutes) {

        Examen examen = examenRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Examen introuvable : " + id));

        if (titre != null && !titre.isEmpty())          examen.setTitre(titre);
        if (description != null)                         examen.setDescription(description);
        if (matiere != null && !matiere.isEmpty())       examen.setMatiere(matiere);
        if (dateExamen != null && !dateExamen.isEmpty()) examen.setDateExamen(LocalDate.parse(dateExamen));
        if (dureeMinutes > 0)                            examen.setDureeMinutes(dureeMinutes);

        return examenRepository.save(examen);
    }

    public Examen changerStatut(Long id, StatutExamen statut) {
        Examen examen = examenRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Examen introuvable : " + id));
        examen.setStatut(statut);
        return examenRepository.save(examen);
    }

    public void supprimerExamen(Long id) {
        if (!examenRepository.existsById(id)) {
            throw new RuntimeException("Examen introuvable : " + id);
        }
        examenRepository.deleteById(id);
    }

    public List<Copie> getCopiesExamen(Long id) {
        return copieRepository.findByExamenId(id);
    }
}