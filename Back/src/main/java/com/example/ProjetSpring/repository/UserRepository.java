package com.example.ProjetSpring.repository;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.ProjetSpring.models.Role;
import com.example.ProjetSpring.models.User;

@Repository
public interface UserRepository extends CrudRepository<User,Long>{
    User findUserById(Long id);
    Optional<User> findByEmail(String email);
    @Modifying
    @Query(value="INSERT INTO user_tab Values(:fn,:ln,:dn,:sn,:en,:rn,:mn,:zn)",nativeQuery = true)
    void insertUser(@Param("fn") Long fn ,@Param("ln") LocalDateTime ln,@Param("dn") boolean dn,@Param("sn") String sn,@Param("en") String en,@Param("rn") String rn,@Param("mn") String mn,@Param("zn") Role zn);

    @Modifying
    @Query(value="DELETE FROM user_tab WHERE id=:na",nativeQuery=true)
    void deleteById(@Param("na") Long id);

    @Modifying
    @Query(value="UPDATE user_tab SET date=:dn , actif=:an,email=:en,password=:pass,name=:nm,prenom=:pn,role=:rn WHERE id=:idn  ",nativeQuery=true)
    void updateUser(@Param("idn") Long idn,@Param("dn") LocalDateTime dn,@Param("an") boolean an,@Param("en") String en,@Param("pass") String pass,@Param("nm") String nm,@Param("pn") String pn,@Param("rn") Role rn);


    
}
