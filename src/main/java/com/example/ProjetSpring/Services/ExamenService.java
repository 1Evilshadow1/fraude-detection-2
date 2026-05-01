package com.example.ProjetSpring.Services;

import com.example.ProjetSpring.models.*;
import com.example.ProjetSpring.repository.ExamenRepository;
import com.example.ProjetSpring.repository.ProfRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

import javax.management.RuntimeErrorException;

@Service
public class ExamenService {

    @Autowired
    private ExamenRepository examenRepository;

    @Autowired
    private ProfRepository profRepository;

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

     // RECUPERER UN EXAMEN PAR ID
    public Examen getExamenById(Long id) {
        return examenRepository.findById(id)
            .orElse(null);
    }

    // RECUPERER LES EXAMENS D UN PROFESSEUR
    public List<Examen> getExamensByProfesseur(Long profId) {
        profRepository.findById(profId)
            .orElse(null);
        return examenRepository.findByProfesseurId(profId);
    }

    // MODIFIER UN EXAMEN
    public Examen modifierExamen(Long id, String titre, String description,
                                  String matiere, String dateExamen, int dureeMinutes) {

        Examen examen = examenRepository.findById(id)
            .orElse(null);

        if (titre != null && !titre.isEmpty())          examen.setTitre(titre);
        if (description != null)                         examen.setDescription(description);
        if (matiere != null && !matiere.isEmpty())       examen.setMatiere(matiere);
        if (dateExamen != null && !dateExamen.isEmpty()) examen.setDateExamen(LocalDate.parse(dateExamen));
        if (dureeMinutes > 0)                            examen.setDureeMinutes(dureeMinutes);

        return examenRepository.save(examen);
    }

    // CHANGER LE STATUT
    public Examen changerStatut(Long id, StatutExamen statut) {
        Examen examen = examenRepository.findById(id)
            .orElse(null);
        examen.setStatut(statut);
        return examenRepository.save(examen);
    }

    // SUPPRIMER UN EXAMEN
    public void supprimerExamen(Long id) {
        if (!examenRepository.existsById(id)) {
            throw new RuntimeErrorException(null);
        }
        examenRepository.deleteById(id);
    }

    // RECUPERER LES COPIES D UN EXAMEN
    public List<Copie> getCopiesExamen(Long id) {
        Examen examen = examenRepository.findById(id)
            .orElse(null);
        return examen.getCopies();
    }
}