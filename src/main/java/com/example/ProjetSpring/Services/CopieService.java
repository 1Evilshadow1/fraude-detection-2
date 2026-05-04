package com.example.ProjetSpring.Services;

import com.example.ProjetSpring.models.Copie;
import com.example.ProjetSpring.models.Etudiant;
import com.example.ProjetSpring.models.Examen;
import com.example.ProjetSpring.repository.CopieRepository;
import com.example.ProjetSpring.repository.EtudiantRepository;
import com.example.ProjetSpring.repository.ExamenRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CopieService {

    @Autowired
    private CopieRepository copieRepository;

    @Autowired
    private ExamenRepository examenRepository;

    @Autowired
    private EtudiantRepository etudiantRepository;

    public Copie deposerCopie(Long etudiantId, Long examenId, String contenu, String cheminFichier) {
        Examen examen = examenRepository.findById(examenId)
                .orElseThrow(() -> new RuntimeException("Examen introuvable : " + examenId));

        Etudiant etudiant = etudiantRepository.findEtudiantById(etudiantId);
        if (etudiant == null) {
            throw new RuntimeException("Etudiant introuvable : " + etudiantId);
        }

        Copie copie = new Copie();
        copie.setExamen(examen);
        copie.setEtudiant(etudiant);
        copie.setContenu(contenu);
        copie.setCheminFichier(cheminFichier);

        return copieRepository.save(copie);
    }

    public Copie noterCopie(Long copieId, Double note) {
        Copie copie = copieRepository.findById(copieId)
                .orElseThrow(() -> new RuntimeException("Copie introuvable : " + copieId));

        copie.setNote(note);
        return copieRepository.save(copie);
    }

    public List<Copie> getCopiesByExamen(Long examenId) {
        return copieRepository.findByExamenId(examenId);
    }

    public Copie getCopieById(Long id) {
        return copieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Copie introuvable : " + id));
    }
}