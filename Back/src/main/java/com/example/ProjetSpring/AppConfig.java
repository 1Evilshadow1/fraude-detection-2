package com.example.ProjetSpring;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration Spring Boot :
 *  - ObjectMapper avec support des dates Java 8 (LocalDateTime, LocalDate)
 */
@Configuration
public class AppConfig {

    @Bean
    public ObjectMapper objectMapper() {
        ObjectMapper mapper = new ObjectMapper();
        // Nécessaire pour sérialiser/désérialiser LocalDateTime, LocalDate
        mapper.registerModule(new JavaTimeModule());
        return mapper;
    }
}
