package com.example.ProjetSpring.repository;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.ProjetSpring.models.Etudiant;

@Repository
public interface EtudiantRepository extends CrudRepository<Etudiant,Long> {
    @Query(value = "SELECT * FROM etudiant_tab WHERE id = :id", nativeQuery = true)
    Etudiant findEtudiantById(@Param("id") Long id);

    @Query(value = "SELECT * FROM etudiant_tab",nativeQuery = true)
    Iterable<Etudiant> findAllIterable();


    @Modifying
    @Query(value="DELETE FROM etudiant_tab WHERE id = :id",nativeQuery = true)
    void deleteEtudiantById(@Param("id") Long id);
}