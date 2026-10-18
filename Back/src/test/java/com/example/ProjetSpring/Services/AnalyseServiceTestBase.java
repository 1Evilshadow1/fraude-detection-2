package com.example.ProjetSpring.Services;

import com.example.ProjetSpring.models.Copie;
import com.example.ProjetSpring.models.Etudiant;
import com.example.ProjetSpring.models.Examen;
import com.example.ProjetSpring.models.Rapport;
import com.example.ProjetSpring.repository.CopieRepository;
import com.example.ProjetSpring.repository.ExamenRepository;
import com.example.ProjetSpring.repository.RapportRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.github.tomakehurst.wiremock.WireMockServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.options;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/**
 * Socle commun des tests de AnalyseService (T10, T11, T28).
 * Flask est simulé par WireMock ; les repositories sont simulés par Mockito (aucune base de données).
 */
abstract class AnalyseServiceTestBase {

    protected static final Long EXAMEN_ID = 1L;
    protected static final String CHEMIN_ANALYSER = "/analyser";

    /** Réponse Flask valide : 1 paire à risque (score 88). */
    protected static final String REPONSE_FLASK_VALIDE = """
            {"examenId":1,"titreExamen":"Examen test","nombreCopiesAnalysees":2,
             "nombrePairesComparees":1,"nombrePairesArisque":1,"similariteMaximale":88,
             "resultats":[{"etudiantA":"Ben Ali Sami","etudiantB":"Trabelsi Nour","copieAId":10,"copieBId":11,
             "similarityScore":88,"niveauRisque":"Élevée","verdict":"Copies très proches",
             "fraudIndicators":["phrases identiques"],"uniqueDifferences":[],"mostSuspiciousSections":"Q2"}]}
            """;

    protected WireMockServer flask;
    protected CopieRepository copieRepository;
    protected ExamenRepository examenRepository;
    protected RapportRepository rapportRepository;
    protected AnalyseService service;

    /** Statut de chaque sauvegarde de rapport, dans l'ordre (le même objet est muté entre deux save). */
    protected final List<String> statutsSauvegardes = new ArrayList<>();
    protected final List<Rapport> rapportsSauvegardes = new ArrayList<>();

    @BeforeEach
    void initialiser() {
        flask = new WireMockServer(options().dynamicPort());
        flask.start();

        copieRepository = mock(CopieRepository.class);
        examenRepository = mock(ExamenRepository.class);
        rapportRepository = mock(RapportRepository.class);

        service = new AnalyseService();
        ReflectionTestUtils.setField(service, "iaServiceUrl", urlFlask());
        ReflectionTestUtils.setField(service, "copieRepository", copieRepository);
        ReflectionTestUtils.setField(service, "examenRepository", examenRepository);
        ReflectionTestUtils.setField(service, "rapportRepository", rapportRepository);
        ReflectionTestUtils.setField(service, "objectMapper", new ObjectMapper());

        Examen examen = new Examen();
        examen.setId(EXAMEN_ID);
        examen.setTitre("Examen test");
        when(examenRepository.findById(EXAMEN_ID)).thenReturn(Optional.of(examen));

        when(rapportRepository.save(any(Rapport.class))).thenAnswer(invocation -> {
            Rapport rapport = invocation.getArgument(0);
            statutsSauvegardes.add(rapport.getStatut());
            if (!rapportsSauvegardes.contains(rapport)) {
                rapportsSauvegardes.add(rapport);
            }
            return rapport;
        });
    }

    @AfterEach
    void arreter() {
        if (flask.isRunning()) {
            flask.stop();
        }
    }

    protected String urlFlask() {
        return "http://localhost:" + flask.port();
    }

    /** Programme le repository pour renvoyer {@code nombre} copies pour l'examen. */
    protected void donnerCopies(int nombre) {
        List<Copie> copies = new ArrayList<>();
        for (int i = 0; i < nombre; i++) {
            Etudiant etudiant = new Etudiant();
            etudiant.setId(100L + i);
            etudiant.setNom("Nom" + i);
            etudiant.setPrenom("Prenom" + i);
            Copie copie = new Copie();
            copie.setId(10L + i);
            copie.setEtudiant(etudiant);
            copie.setCheminFichier("C:\\uploads\\examen_1\\copie" + i + ".pdf");
            copie.setContenu("contenu " + i);
            copies.add(copie);
        }
        when(copieRepository.findByExamenIdWithEtudiant(EXAMEN_ID)).thenReturn(copies);
    }
}
