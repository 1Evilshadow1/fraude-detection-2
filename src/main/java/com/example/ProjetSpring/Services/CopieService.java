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

    // Déposer une copie
    public Copie deposerCopie(Long etudiantId, Long examenId, String contenu, String cheminFichier) {
        Examen examen = examenRepository.findById(examenId)
                .orElse(null);
        
        Etudiant etudiant = etudiantRepository.findById(etudiantId)
                .orElse(null);

        Copie copie = new Copie();
        copie.setExamen(examen);
        copie.setEtudiant(etudiant);
        copie.setContenu(contenu);
        copie.setCheminFichier(cheminFichier);
        
        return copieRepository.save(copie);
    }

    // Noter une copie
    public Copie noterCopie(Long copieId, Double note) {
        Copie copie = copieRepository.findById(copieId)
                .orElse(null);
        
        copie.setNote(note);
        return copieRepository.save(copie);
    }

    // Récupérer toutes les copies d'un examen
    public List<Copie> getCopiesByExamen(Long examenId) {
        return copieRepository.findByExamenId(examenId);
    }

    // Récupérer une copie par ID
    public Copie getCopieById(Long id) {
        return copieRepository.findById(id)
                .orElse(null);
    }
}