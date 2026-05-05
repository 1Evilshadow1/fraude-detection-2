package com.example.ProjetSpring.Controller;

import org.springframework.web.bind.annotation.RestController;

import com.example.ProjetSpring.Services.ProfService;
import com.example.ProjetSpring.models.Prof;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;


@RestController
public class ProfController {
    private ProfService profService;

    public ProfController(ProfService profService){
        this.profService=profService;
    }

    @PostMapping("/addProf")
    public ResponseEntity<?> PostProf(@RequestBody Prof P) {
        try{
            profService.saveProfService(P);
            return ResponseEntity.status(HttpStatus.CREATED).body(P);
            

        }catch(Exception e){
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/findUser/{id}")
    public ResponseEntity<?> getProf(@PathVariable Long id) {
        try{
            Prof P= profService.findProf(id);
            return ResponseEntity.status(HttpStatus.OK).body(P);

        }catch(Exception e){
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @GetMapping("/allProf")
    public ResponseEntity<?> getAllProf(){
        try{
            Iterable<Prof> L=profService.findallIterable();
            return ResponseEntity.ok().body(L);

        }catch(RuntimeException e){
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @Modifying
    @GetMapping("/deleteProf/{id}")
    public ResponseEntity<?> deleteProf(@PathVariable Long id ){
        try{
            int  P = profService.deleteProf(id);
            return ResponseEntity.ok().body(P);

        }catch(RuntimeException e){
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    
    


    

    
}
