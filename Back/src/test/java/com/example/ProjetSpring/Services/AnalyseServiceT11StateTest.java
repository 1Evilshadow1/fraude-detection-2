package com.example.ProjetSpring.Services;

import com.example.ProjetSpring.models.Rapport;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import java.util.List;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.post;
import static com.github.tomakehurst.wiremock.client.WireMock.urlEqualTo;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

/**
 * T11 - Cycle de vie d'un rapport d'analyse (EXF-08, EXF-13). Responsable : Omar ZAIRI.
 * Technique : test de transition d'état.
 *
 * <pre>
 *   (lancer) --> EN_COURS --(succès)--> TERMINE
 *                    \--(échec)-----> ERREUR        (le plan nomme cet état « ECHOUE »)
 * </pre>
 * Transitions valides testées : lancer, succès, échec. Transition invalide : TERMINE -> EN_COURS.
 * Constat : le statut est une simple chaîne de caractères sans garde -> voir BUG-10.
 */
@Tag("t11")
class AnalyseServiceT11StateTest extends AnalyseServiceTestBase {

    private void flaskRepondSucces() {
        flask.stubFor(post(urlEqualTo(CHEMIN_ANALYSER)).willReturn(aResponse()
                .withStatus(200).withHeader("Content-Type", "application/json").withBody(REPONSE_FLASK_VALIDE)));
    }

    private void flaskRepondErreur() {
        flask.stubFor(post(urlEqualTo(CHEMIN_ANALYSER)).willReturn(aResponse().withStatus(500)));
    }

    @Test
    @DisplayName("Nouveau rapport : état initial EN_COURS")
    void etatInitial() {
        assertEquals("EN_COURS", new Rapport().getStatut());
    }

    @Test
    @DisplayName("Transition valide EN_COURS -> TERMINE (succès)")
    void enCoursVersTermine() throws Exception {
        donnerCopies(2);
        flaskRepondSucces();

        service.lancerAnalyse(EXAMEN_ID);

        assertEquals(List.of("EN_COURS", "TERMINE"), statutsSauvegardes);
        assertEquals("TERMINE", rapportsSauvegardes.get(0).getStatut());
    }

    @Test
    @DisplayName("Transition valide EN_COURS -> ERREUR (échec Flask)")
    void enCoursVersErreur() {
        donnerCopies(2);
        flaskRepondErreur();

        assertThrows(Exception.class, () -> service.lancerAnalyse(EXAMEN_ID));

        assertEquals(List.of("EN_COURS", "ERREUR"), statutsSauvegardes);
        assertEquals("ERREUR", rapportsSauvegardes.get(0).getStatut());
    }

    @Test
    @DisplayName("Historique : chaque analyse crée un nouveau rapport (échec puis succès)")
    void chaqueAnalyseCreeUnNouveauRapport() throws Exception {
        donnerCopies(2);

        flaskRepondErreur();
        assertThrows(Exception.class, () -> service.lancerAnalyse(EXAMEN_ID));
        flask.resetAll();
        flaskRepondSucces();
        service.lancerAnalyse(EXAMEN_ID);

        assertEquals(2, rapportsSauvegardes.size());
        assertNotSame(rapportsSauvegardes.get(0), rapportsSauvegardes.get(1));
        assertEquals("ERREUR", rapportsSauvegardes.get(0).getStatut());
        assertEquals("TERMINE", rapportsSauvegardes.get(1).getStatut());
        assertEquals(List.of("EN_COURS", "ERREUR", "EN_COURS", "TERMINE"), statutsSauvegardes);
    }

    @Test
    @DisplayName("Historique : getRapportsParExamen renvoie tous les rapports de l'examen")
    void historiqueDesRapports() {
        when(rapportRepository.findByExamenId(EXAMEN_ID)).thenReturn(List.of(new Rapport(), new Rapport()));
        assertEquals(2, service.getRapportsParExamen(EXAMEN_ID).size());
    }

    @Test
    @DisplayName("getDernierRapport : aucun rapport -> exception explicite")
    void aucunRapport() {
        when(rapportRepository.findTopByExamenIdOrderByDateAnalyseDesc(EXAMEN_ID)).thenReturn(java.util.Optional.empty());
        RuntimeException erreur = assertThrows(RuntimeException.class, () -> service.getDernierRapport(EXAMEN_ID));
        assertEquals("Aucun rapport trouvé pour l'examen 1", erreur.getMessage());
    }

    /**
     * BUG-10 (test de caractérisation) : la transition invalide TERMINE -> EN_COURS (et même un statut
     * inventé) n'est PAS refusée. Le jour où une garde sera ajoutée, ce test échouera : il faudra alors
     * le remplacer par un assertThrows (comportement attendu par le plan de test).
     */
    @Test
    @DisplayName("BUG-10 : transition invalide TERMINE -> EN_COURS acceptée (aucune garde d'état)")
    void transitionInvalideNonRefusee_BUG10() {
        Rapport rapport = new Rapport();
        rapport.setStatut("TERMINE");

        assertDoesNotThrow(() -> rapport.setStatut("EN_COURS"));
        assertDoesNotThrow(() -> rapport.setStatut("N_IMPORTE_QUOI"));
        assertEquals("N_IMPORTE_QUOI", rapport.getStatut());
    }
}
