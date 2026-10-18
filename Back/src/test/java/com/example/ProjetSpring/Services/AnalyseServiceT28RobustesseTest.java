package com.example.ProjetSpring.Services;

import com.example.ProjetSpring.Controller.AnalyseController;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.springframework.http.client.ClientHttpRequestFactory;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.List;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.post;
import static com.github.tomakehurst.wiremock.client.WireMock.postRequestedFor;
import static com.github.tomakehurst.wiremock.client.WireMock.urlEqualTo;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * T28 - Robustesse côté Spring Boot face aux pannes de Flask / du LLM (ENF-07). Responsable : Omar ZAIRI.
 * Technique : estimation d'erreurs (429, 503, réponse vide, délai d'attente, panne totale).
 * Les cas côté Flask (fichier corrompu, texte arabe, copie vide) sont dans Back/tests/test_t28_robustesse.py.
 *
 * Défauts documentés par des tests de caractérisation (BUG-11 et BUG-12).
 */
@Tag("t28")
class AnalyseServiceT28RobustesseTest extends AnalyseServiceTestBase {

    @Test
    @DisplayName("Flask répond 503 -> rapport ERREUR et exception 5xx propagée")
    void flask503() {
        donnerCopies(2);
        flask.stubFor(post(urlEqualTo(CHEMIN_ANALYSER)).willReturn(aResponse().withStatus(503)));

        assertThrows(HttpServerErrorException.class, () -> service.lancerAnalyse(EXAMEN_ID));

        assertEquals(List.of("EN_COURS", "ERREUR"), statutsSauvegardes);
    }

    @Test
    @DisplayName("Flask répond 429 -> rapport ERREUR, exception 4xx propagée")
    void flask429() {
        donnerCopies(2);
        flask.stubFor(post(urlEqualTo(CHEMIN_ANALYSER)).willReturn(aResponse().withStatus(429)));

        assertThrows(HttpClientErrorException.TooManyRequests.class, () -> service.lancerAnalyse(EXAMEN_ID));

        assertEquals(List.of("EN_COURS", "ERREUR"), statutsSauvegardes);
    }

    @Test
    @DisplayName("Flask répond 500 avec un corps HTML -> échec propre, rapport ERREUR")
    void flask500Html() {
        donnerCopies(2);
        flask.stubFor(post(urlEqualTo(CHEMIN_ANALYSER)).willReturn(aResponse().withStatus(500)
                .withHeader("Content-Type", "text/html").withBody("<html><h1>Internal Server Error</h1></html>")));

        assertThrows(HttpServerErrorException.class, () -> service.lancerAnalyse(EXAMEN_ID));

        assertEquals(List.of("EN_COURS", "ERREUR"), statutsSauvegardes);
    }

    @Test
    @DisplayName("Aucune nouvelle tentative après un 503 : exactement 1 appel à Flask (absence de retry)")
    void aucunRetryApres503() {
        donnerCopies(2);
        flask.stubFor(post(urlEqualTo(CHEMIN_ANALYSER)).willReturn(aResponse().withStatus(503)));

        assertThrows(HttpServerErrorException.class, () -> service.lancerAnalyse(EXAMEN_ID));

        flask.verify(1, postRequestedFor(urlEqualTo(CHEMIN_ANALYSER)));
    }

    @Test
    @DisplayName("Un Flask lent mais qui répond finit par réussir (le client attend)")
    void flaskLentMaisRepond() throws Exception {
        donnerCopies(2);
        flask.stubFor(post(urlEqualTo(CHEMIN_ANALYSER)).willReturn(aResponse()
                .withStatus(200).withHeader("Content-Type", "application/json")
                .withBody(REPONSE_FLASK_VALIDE).withFixedDelay(1500)));

        long debut = System.currentTimeMillis();
        service.lancerAnalyse(EXAMEN_ID);

        assertEquals(List.of("EN_COURS", "TERMINE"), statutsSauvegardes);
        org.junit.jupiter.api.Assertions.assertTrue(System.currentTimeMillis() - debut >= 1400);
    }

    /**
     * BUG-11 (caractérisation) : le RestTemplate est créé par {@code new RestTemplate()} sans délai de
     * connexion ni de lecture (-1 = illimité). Un Flask qui ne répond jamais bloque le thread indéfiniment.
     * Quand un timeout sera configuré (ex. 120 s), ce test échouera et devra être mis à jour.
     */
    @Test
    @DisplayName("BUG-11 : aucun timeout configuré sur le RestTemplate (attente illimitée)")
    void aucunTimeoutConfigure_BUG11() {
        RestTemplate restTemplate = (RestTemplate) ReflectionTestUtils.getField(service, "restTemplate");
        ClientHttpRequestFactory fabrique = restTemplate.getRequestFactory();

        Object delaiLecture = ReflectionTestUtils.getField(fabrique, "readTimeout");
        Object delaiConnexion = ReflectionTestUtils.getField(fabrique, "connectTimeout");

        assertEquals(-1L, ((Number) delaiLecture).longValue(), "délai de lecture illimité");
        assertEquals(-1L, ((Number) delaiConnexion).longValue(), "délai de connexion illimité");
    }

    /**
     * BUG-12 (caractérisation) : AnalyseController attrape RuntimeException -> 400. Or les erreurs
     * réseau de RestTemplate (RestClientException) héritent de RuntimeException : une panne de Flask
     * est donc renvoyée au client comme « 400 Bad Request » (faute du client) au lieu de 502/503.
     */
    @Test
    @DisplayName("BUG-12 : panne de Flask renvoyée en 400 au lieu de 502/503 par le contrôleur")
    void panneFlaskRenvoyee400_BUG12() throws Exception {
        AnalyseService serviceSimule = mock(AnalyseService.class);
        when(serviceSimule.lancerAnalyse(anyLong()))
                .thenThrow(new org.springframework.web.client.ResourceAccessException("Connection refused"));
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(controleur(serviceSimule)).build();

        mockMvc.perform(MockMvcRequestBuilders.post("/api/analyses/examen/1"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erreur").exists());
    }

    @Test
    @DisplayName("Contrôleur : une seule copie -> 400 avec message explicite (R1)")
    void controleurUneSeuleCopie() throws Exception {
        AnalyseService serviceSimule = mock(AnalyseService.class);
        when(serviceSimule.lancerAnalyse(anyLong()))
                .thenThrow(new RuntimeException("Il faut au moins 2 copies pour comparer (trouvé : 1)"));
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(controleur(serviceSimule)).build();

        mockMvc.perform(MockMvcRequestBuilders.post("/api/analyses/examen/1"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erreur").value("Il faut au moins 2 copies pour comparer (trouvé : 1)"));
    }

    private static AnalyseController controleur(AnalyseService serviceSimule) {
        AnalyseController controleur = new AnalyseController();
        ReflectionTestUtils.setField(controleur, "analyseService", serviceSimule);
        return controleur;
    }
}
