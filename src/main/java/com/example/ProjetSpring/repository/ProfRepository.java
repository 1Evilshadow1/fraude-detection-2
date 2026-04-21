package com.example.ProjetSpring.repository;

import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import com.example.ProjetSpring.models.Prof;


@Repository
public interface ProfRepository extends CrudRepository<Prof,Long> {

     Prof findProfById(Long id);


}
