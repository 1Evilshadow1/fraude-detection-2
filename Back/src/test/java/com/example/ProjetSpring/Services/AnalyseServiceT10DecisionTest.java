package com.example.ProjetSpring.Services;

import com.example.ProjetSpring.models.RapportDTO;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClientException;

import java.util.List;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.post;
import static com.github.tomakehurst.wiremock.client.WireMock.postRequestedFor;
import static com.github.tomakehurst.wiremock.client.WireMock.urlEqualTo;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * T10 - Décision de lancement et d'issue d'une analyse (EXF-08, ENF-07). Responsable : Omar ZAIRI.
 * Technique : table de décision, 3 conditions -> 8 combinaisons, regroupées en règles.
 *
 * <pre>
 *  C1 : au moins 2 copies          V V V V F F F F
 *  C2 : Flask joignable            V V F F V V F F
 *  C3 : réponse LLM conforme       V F V F V F V F
 *  ---------------------------------------------------------------
 *  R1 (C1=F, tout le reste indifférent) : refus, Flask jamais appelé, aucun rapport
 *  R2 (C1=V, C2=F)                      : rapport EN_COURS puis ERREUR, exception propagée
 *  R3 (C1=V, C2=V, C3=F)                : rapport EN_COURS puis ERREUR, exception propagée
 *  R4 (C1=V, C2=V, C3=V)                : rapport EN_COURS puis TERMINE, résultats persistés
 * </pre>
 * Écart avec le plan : le code nomme le statut d'échec « ERREUR » (et non « ECHOUE »).
 */
@Tag("t10")
class AnalyseServiceT10DecisionTest extends AnalyseServiceTestBase {

    @Test
    @DisplayName("R1 (C2=V) : une seule copie -> refus explicite, Flask non sollicité, aucun rapport")
    void r1_uneSeuleCopie_flaskJoignable() {
        donnerCopies(1);
        flask.stubFor(post(urlEqualTo(CHEMIN_ANALYSER)).willReturn(aResponse().withStatus(200)));

        RuntimeException erreur = assertThrows(RuntimeException.class, () -> service.lancerAnalyse(EXAMEN_ID));

        assertTrue(erreur.getMessage().contains("au moins 2 copies"), erreur.getMessage());
        flask.verify(0, postRequestedFor(urlEqualTo(CHEMIN_ANALYSER)));
        assertTrue(statutsSauvegardes.isEmpty(), "aucun rapport ne doit être créé");
    }

    @Test
    @DisplayName("R1 (C2=F) : une seule copie et Flask arrêté -> même refus (C1 prioritaire)")
    void r1_uneSeuleCopie_flaskArrete() {
        donnerCopies(1);
        flask.stop();

        RuntimeException erreur = assertThrows(RuntimeException.class, () -> service.lancerAnalyse(EXAMEN_ID));

        assertTrue(erreur.getMessage().contains("au moins 2 copies"), erreur.getMessage());
        assertTrue(statutsSauvegardes.isEmpty());
    }

    @Test
    @DisplayName("R1 : zéro copie -> refus")
    void r1_zeroCopie() {
        donnerCopies(0);
        assertThrows(RuntimeException.class, () -> service.lancerAnalyse(EXAMEN_ID));
        assertTrue(statutsSauvegardes.isEmpty());
    }

    @Test
    @DisplayName("R2 : Flask arrêté -> rapport ERREUR, exception de connexion propagée")
    void r2_flaskArrete() {
        donnerCopies(2);
        flask.stop();

        RestClientException erreur = assertThrows(RestClientException.class, () -> service.lancerAnalyse(EXAMEN_ID));

        assertInstanceOf(ResourceAccessException.class, erreur);
        assertEquals(List.of("EN_COURS", "ERREUR"), statutsSauvegardes);
    }

    @Test
    @DisplayName("R3 : réponse JSON tronquée -> rapport ERREUR")
    void r3_reponseInvalide_jsonTronque() {
        donnerCopies(2);
        flask.stubFor(post(urlEqualTo(CHEMIN_ANALYSER)).willReturn(aResponse()
                .withStatus(200).withHeader("Content-Type", "application/json")
                .withBody("{\"examenId\":1,\"resultats\":[{\"etudiantA\":\"Ali")));

        assertThrows(RestClientException.class, () -> service.lancerAnalyse(EXAMEN_ID));

        assertEquals(List.of("EN_COURS", "ERREUR"), statutsSauvegardes);
    }

    @Test
    @DisplayName("R3 : réponse vide (corps absent) -> « Réponse vide du microservice IA » et rapport ERREUR")
    void r3_reponseInvalide_corpsVide() {
        donnerCopies(2);
        flask.stubFor(post(urlEqualTo(CHEMIN_ANALYSER)).willReturn(aResponse().withStatus(200)));

        RuntimeException erreur = assertThrows(RuntimeException.class, () -> service.lancerAnalyse(EXAMEN_ID));

        assertTrue(erreur.getMessage().contains("Réponse vide"), erreur.getMessage());
        assertEquals(List.of("EN_COURS", "ERREUR"), statutsSauvegardes);
    }

    @Test
    @DisplayName("R4 : tout est vrai -> rapport TERMINE, résultats persistés, payload Flask correct")
    void r4_nominal() throws Exception {
        donnerCopies(2);
        flask.stubFor(post(urlEqualTo(CHEMIN_ANALYSER)).willReturn(aResponse()
                .withStatus(200).withHeader("Content-Type", "application/json").withBody(REPONSE_FLASK_VALIDE)));

        RapportDTO dto = service.lancerAnalyse(EXAMEN_ID);

        assertEquals(List.of("EN_COURS", "TERMINE"), statutsSauvegardes);
        var rapport = rapportsSauvegardes.get(0);
        assertEquals(2, rapport.getNombreCopies());
        assertEquals(1, rapport.getNombrePaires());
        assertEquals(1, rapport.getNombrePairesARisque());
        assertEquals(88, rapport.getSimilariteMaximale());
        assertTrue(rapport.getResultatsJson().contains("Copies très proches"));
        assertEquals(1, dto.getResultats().size());
        assertEquals(88, dto.getResultats().get(0).getSimilarityScore());
        assertEquals(EXAMEN_ID, dto.getExamenId());
        // Le chemin Windows est converti en slashs avant l'envoi à Flask
        flask.verify(1, postRequestedFor(urlEqualTo(CHEMIN_ANALYSER))
                .withRequestBody(com.github.tomakehurst.wiremock.client.WireMock.containing("C:/uploads/examen_1/copie0.pdf")));
    }

    @Test
    @DisplayName("Examen inexistant -> exception explicite, aucun rapport")
    void examenInexistant() {
        RuntimeException erreur = assertThrows(RuntimeException.class, () -> service.lancerAnalyse(999L));
        assertTrue(erreur.getMessage().contains("Examen introuvable"));
        assertTrue(statutsSauvegardes.isEmpty());
    }
}
