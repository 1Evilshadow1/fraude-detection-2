package com.example.ProjetSpring.repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import com.example.ProjetSpring.models.User;

@Repository
public interface UserRepository extends CrudRepository<User,Long>{

    User findUserById(Long id);
    

}
