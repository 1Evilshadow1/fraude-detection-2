package com.example.ProjetSpring.Services;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.ProjetSpring.models.User;
import com.example.ProjetSpring.repository.UserRepository;

@Service
public class AccountService {
    private UserRepository userRepository;

    public AccountService(UserRepository userRepository){
        this.userRepository=userRepository;
    }
    public User serviceAccount(long id){
        User U=userRepository.findUserById(id);
        return U;
    }
    public Iterable<User> ListUsers(){
        Iterable<User> L=userRepository.findAll();
        return L;
    }
}
