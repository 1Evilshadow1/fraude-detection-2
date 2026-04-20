package com.example.ProjetSpring.Services;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;

import com.example.ProjetSpring.models.User;
import com.example.ProjetSpring.repository.UserRepository;

import jakarta.transaction.Transactional;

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
    @Transactional
    public void insertUser( User U){
        userRepository.insertUser(U.getId(),U.getDateCreation(),U.isActif(),U.getEmail(),U.getMdp(),U.getNom(),U.getPrenom(),U.getRole());  
    }

    @Transactional
    public void deleteUser(Long id ){
        userRepository.deleteById(id);
    }

    @Transactional
    public void updateUser(User U){
        User Un=userRepository.findUserById(U.getId());
        if(U.getEmail()!=null){
            Un.setEmail(U.getEmail());
        }
        if(U.getMdp()!=null){
            Un.setMdp(U.getMdp());
        }
        if(U.getNom()!=null){
            Un.setNom(U.getNom());
        }
        if(U.getPrenom()!=null){
            Un.setPrenom(U.getPrenom());
        }
        if(U.getRole()!=null){
            Un.setRole(U.getRole());
        }
        userRepository.updateUser(Un.getId(),Un.getDateCreation(),Un.isActif(),Un.getEmail(),Un.getMdp(),Un.getNom(),Un.getPrenom(),Un.getRole());
        
    }
}
