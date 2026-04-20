package com.example.ProjetSpring.Controller;

import org.springframework.web.bind.annotation.RestController;

import com.example.ProjetSpring.Services.AccountService;
import com.example.ProjetSpring.models.User;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;





@RestController
public class AccountController {
    private final AccountService  accountService;
    public AccountController(AccountService accountService){
        this.accountService=accountService;
    }
    @GetMapping("/User")
    public User getAllUser(@RequestBody User U) {
        return accountService.serviceAccount(U.getId());
    }
    @GetMapping("/Users")
    public Iterable<User> getAllUser() {
        return accountService.ListUsers();
    }
    @PostMapping("/AddUser")
    public ResponseEntity<?> AddUser(@RequestBody User U) {        
        try{
            accountService.insertUser(U);
            return ResponseEntity.status(HttpStatus.ACCEPTED).body(U);

        }catch(Exception e){
            return ResponseEntity.badRequest().body(U);


        }  
    }
    @PostMapping("/deleteUser")
    public ResponseEntity<?> DeleteUser(@RequestBody User U) {
        try{
            accountService.deleteUser(U.getId());
            return ResponseEntity.status(HttpStatus.ACCEPTED).body(accountService.serviceAccount(U.getId()));


        }catch(Exception e){
            return ResponseEntity.badRequest().body(accountService.serviceAccount(U.getId()));

        }   
    }
    @PutMapping("/UpdateUser")
    public ResponseEntity<?> UpdateUser(@RequestBody User U) {
        try{
            accountService.updateUser(U);
            return ResponseEntity.status(HttpStatus.OK).body(U);

        }catch(Exception e){
            return ResponseEntity.badRequest().body(e.getMessage());

        }
    }
    
    
}
