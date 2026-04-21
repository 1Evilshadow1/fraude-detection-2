package com.example.ProjetSpring.Controller;

import org.springframework.web.bind.annotation.RestController;

import com.example.ProjetSpring.Services.EtudiantService;
import com.example.ProjetSpring.models.Etudiant;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
public class EtudiantController {
    private EtudiantService etudiantService;

    public EtudiantController(EtudiantService etudiantService){
        this.etudiantService=etudiantService;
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
