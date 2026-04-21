package com.example.ProjetSpring.repository;

import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import com.example.ProjetSpring.models.Mat;

@Repository
public interface MatRepository extends CrudRepository<Mat,Long> {

    
}
