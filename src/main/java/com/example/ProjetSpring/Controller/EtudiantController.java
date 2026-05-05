package com.example.ProjetSpring.Controller;

import org.springframework.web.bind.annotation.RestController;

import com.example.ProjetSpring.Services.EtudiantService;
import com.example.ProjetSpring.models.Etudiant;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.example.ProjetSpring.repository.EtudiantRepository;


@RestController
public class EtudiantController {
    private EtudiantService etudiantService;
    private EtudiantRepository etudiantRepository;

    public EtudiantController(EtudiantService etudiantService, EtudiantRepository etudiantRepository){
        this.etudiantService=etudiantService;
        this.etudiantRepository=etudiantRepository;
    }

    @GetMapping("/api/etudiants/{id}")
    public ResponseEntity<?> getEtudiant(@PathVariable Long id) {
        return etudiantRepository.findById(id)
                .map(e -> ResponseEntity.ok((Object) e))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/addEtd")
    public ResponseEntity<?> postETD(@RequestBody Etudiant E) {
        Etudiant ET= new Etudiant();
        try{
            ET=etudiantService.saveEtudiant(E);
            return ResponseEntity.status(HttpStatus.CREATED).body(ET);

        }catch(Exception e){
            return ResponseEntity.badRequest().body(ET);
        }
    }
    

    
    
}
