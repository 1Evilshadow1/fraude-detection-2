import api from './api';

// --- Examens ---
export const createExamen = (data) => api.post('/api/examens', data);
export const getExamensByProfesseur = (profId) => api.get(`/api/examens/professeur/${profId}`);
export const getExamenById = (id) => api.get(`/api/examens/${id}`);
export const modifierExamen = (id, data) => api.put(`/api/examens/${id}`, data);
export const changerStatutExamen = (id, statut) => api.patch(`/api/examens/${id}/statut?statut=${statut}`);
export const supprimerExamen = (id) => api.delete(`/api/examens/${id}`);
export const getCopiesExamen = (id) => api.get(`/api/examens/${id}/copies`);

// --- Copies ---
export const deposerCopie = (etudiantId, examenId, fichier) => {
  const formData = new FormData();
  formData.append('etudiantId', etudiantId);
  formData.append('examenId', examenId);
  formData.append('fichier', fichier);
  return api.post('/api/copies', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
export const getCopieById = (id) => api.get(`/api/copies/${id}`);
export const getCopiesByExamenId = (examenId) => api.get(`/api/copies/examen/${examenId}`);
export const noterCopie = (id, note) => api.patch(`/api/copies/${id}/note?note=${note}`);

// --- Analyse IA ---
export const lancerAnalyse = (examenId) => api.post(`/api/analyses/examen/${examenId}`);
export const getRapportsExamen = (examenId) => api.get(`/api/analyses/examen/${examenId}`);
export const getDernierRapportExamen = (examenId) => api.get(`/api/analyses/examen/${examenId}/dernier`);

// --- Rapports (Anciens mock, à conserver si utiles ailleurs) ---

/** GET /enseignant/rapports/:id/pdf — download PDF report (blob) */
export const downloadRapportPdf = (id) => api.get(`/api/analyses/examen/${id}/pdf`, { responseType: 'blob' });

/** GET /enseignant/liste-noire — get blacklisted students */
export const getListeNoire = () => api.get('/enseignant/liste-noire');

/** DELETE /enseignant/liste-noire/:id — remove a student from blacklist */
export const removeFromListeNoire = (id) =>
  api.delete(`/enseignant/liste-noire/${id}`);

/** GET /enseignant/profil — get my profile */
export const getMyProfil = () => api.get('/enseignant/profil');

/** PUT /enseignant/profil — update my profile */
export const updateMyProfil = (data) => api.put('/enseignant/profil', data);
