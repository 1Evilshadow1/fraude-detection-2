package com.example.ProjetSpring.repository;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.ProjetSpring.models.Prof;


@Repository
public interface ProfRepository extends CrudRepository<Prof,Long> {

     Prof findProfById(Long id);

     @Query(value ="SELECT * FROM professeur_tab" ,nativeQuery=true)
     Iterable<Prof> findallIterable();

     @Modifying
     @Query(value="DELETE FROM professeur_tab WHERE id=:id ",nativeQuery=true)
     int  deleteProf(@Param("id") Long id );


}
