package com.example.ProjetSpring.Services;

import org.springframework.stereotype.Service;

import com.example.ProjetSpring.models.Etudiant;
import com.example.ProjetSpring.repository.EtudiantRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import jakarta.transaction.Transactional;

@Service
public class EtudiantService {
    private EtudiantRepository etudiantRepository;
    private static final Logger logger = LoggerFactory.getLogger(MatServices.class);


    public EtudiantService(EtudiantRepository etudiantRepository){
        this.etudiantRepository=etudiantRepository;
    }
     @Transactional  
     public Etudiant saveEtudiant(Etudiant U){
        Etudiant E= new Etudiant();
        E.setId(U.getId());
        E.setNom(U.getNom());
        E.setPrenom(U.getPrenom());
        E.setEmail(U.getEmail());
        E.setMdp(U.getMdp());
        E.setDateCreation(U.getDateCreation());
        E.setNiveau(U.getNiveau());
        E.setFiliere(U.getFiliere());
        E.setGroupe(U.getGroupe());
        E.setMatricule(U.getMatricule());
        E.setRole(U.getRole());
        logger.info(E.toString());
        etudiantRepository.save(E);
        return E;
    }
    
    public Iterable<Etudiant> findall(){
        Iterable<Etudiant> E=etudiantRepository.findAllIterable();
        return E;
    }
    @Transactional  
    public void deleteEtudiant(Long id){
        etudiantRepository.deleteEtudiantById(id);}
}