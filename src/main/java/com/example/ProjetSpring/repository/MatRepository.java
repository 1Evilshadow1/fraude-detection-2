package com.example.ProjetSpring.repository;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.ProjetSpring.models.Mat;

@Repository
public interface MatRepository extends CrudRepository<Mat,Long> {

    @Query(value="SELECT * FROM mat_tab", nativeQuery = true)
    Iterable<Mat> findAllMat();

    @Modifying
    @Query(value = "DELETE FROM mat_tab WHERE id=:id", nativeQuery = true)
    int DeletMat(@Param("id") Long id );

    
}
