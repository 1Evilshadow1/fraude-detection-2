package com.example.ProjetSpring.Services;

import org.springframework.stereotype.Service;

import com.example.ProjetSpring.models.Prof;
import com.example.ProjetSpring.repository.ProfRepository;

import jakarta.transaction.Transactional;

@Service
public class ProfService {
   private ProfRepository profRepository;

   public ProfService(ProfRepository profRepository){
     this.profRepository=profRepository;
   }
   @Transactional
   public void saveProfService(Prof P){
    Prof p2=new Prof();
    p2.setActif(P.isActif());
    p2.setEmail(P.getEmail());
    p2.setNom(P.getNom());
    p2.setId(P.getId());
    p2.setPrenom(P.getPrenom());
    p2.setMdp(P.getMdp());
    p2.setDateCreation(P.getDateCreation());
    p2.setGradeAcademique(P.getGradeAcademique());
    p2.setDepartement(P.getDepartement());
    p2.setRole(P.getRole());

    profRepository.save(p2);;
   }

   public Prof findProf(Long id ){
      return profRepository.findProfById(id);
   }

   public Iterable<Prof> findallIterable(){
      return profRepository.findAll();
   }
   
   @Transactional
   public int  deleteProf(Long id){
      return profRepository.deleteProf(id);
   }
}
