import api from './api';

export const getTeachers = () => api.get('/allProf');

export const createTeacher = (data) => api.post('/addProf', data);

export const updateTeacher = (id, data) => api.put(`/profs/${id}`, data);

export const deleteTeacher = (id) => api.get(`/deleteProf/${id}`);

export const getDashboardStats = () => api.get('/admin/stats');

export const getRecentActivity = () => api.get('/admin/activity');

// --- Matieres API ---
export const getMatieres = () => api.get('/AllMat');
export const createMatiere = (idprof, data) => api.post(`/addMat/${idprof}`, data);
export const updateMatiere = (id, data) => api.put(`/matieres/${id}`, data);
export const deleteMatiere = (id) => api.get(`/deleteMat/${id}`);



export const createEtudiant  = (data) => api.post('/addEtd', data);
export const getEtudiants    = () => api.get('/allEtd');
export const updateEtudiant  = (id, data) => api.put(`/etudiants/${id}`, data);
export const deleteEtudiant  = (id) => api.post(`/deleteEtd/${id}`);