package com.example.ProjetSpring.Controller;

import org.springframework.web.bind.annotation.RestController;

import com.example.ProjetSpring.Services.MatServices;
import com.example.ProjetSpring.models.Mat;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
public class MatController {
    private MatServices matServices;
    public MatController(MatServices matServices){
        this.matServices=matServices;
    }

    @PostMapping("/addMat/{id}")
    public ResponseEntity<?> PostMat(@RequestBody Mat m,@PathVariable Long id) {
        try{
            matServices.SaveMatService(m,id);
            return ResponseEntity.status(HttpStatus.CREATED).body(m);

        }catch(Exception e){
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/AllMat")

    public ResponseEntity<?> findAllMat(){
        try{
            Iterable<Mat> M= matServices.findallMat();
            return ResponseEntity.ok().body(M);
        }catch(RuntimeException e){
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/deleteMat/{id}")

    public ResponseEntity<?> deleteMat(@PathVariable Long id){
        try{
            int a= matServices.DeleteMat(id);
            return ResponseEntity.ok().body(a);


        }catch(RuntimeException e){
            return ResponseEntity.badRequest().body(e.getMessage());
 
        }
    }
    

    
}
