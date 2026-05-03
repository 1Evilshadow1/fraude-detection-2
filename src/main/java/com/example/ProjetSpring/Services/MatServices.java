package com.example.ProjetSpring.Services;

import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.example.ProjetSpring.models.Mat;
import com.example.ProjetSpring.models.Prof;
import com.example.ProjetSpring.repository.MatRepository;
import com.example.ProjetSpring.repository.ProfRepository;

import jakarta.transaction.Transactional;

@Service
public class MatServices {
    private MatRepository matRepository;
    private ProfRepository profRepository;
    private static final Logger logger = LoggerFactory.getLogger(MatServices.class);
    public MatServices(MatRepository matRepository ,ProfRepository profRepository){
        this.matRepository=matRepository;
        this.profRepository=profRepository;
    }
    @Transactional
    public void SaveMatService(Mat m,Long id ){
        Mat m2= new Mat();
        m2.setId(m.getId());
        m2.setClassName(m.getClassName());
        m2.setTitre(m.getTitre());
        m2.setNbrH(m.getNbrH());
        Prof P= profRepository.findProfById(id);
        m2.setP1(P);
        logger.info("Id={}",m2.getP1().getId());
        matRepository.save(m2);
    }
    
    public Iterable<Mat> findallMat(){
        return matRepository.findAllMat();
    }

    @Transactional
    public int DeleteMat(Long id){
        return matRepository.DeletMat(id);
    }
}
