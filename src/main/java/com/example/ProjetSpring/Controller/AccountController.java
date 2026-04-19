package com.example.ProjetSpring.Controller;

import org.springframework.web.bind.annotation.RestController;

import com.example.ProjetSpring.Services.AccountService;
import com.example.ProjetSpring.models.User;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;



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
    
}
