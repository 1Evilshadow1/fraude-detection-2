import api from './api';

/** POST /auth/login — returns { token, user } */
export const loginRequest = (email, password, role) =>
  api.post('/auth/login', { email, password, role });

/** POST /auth/logout */
export const logoutRequest = () => api.post('/auth/logout');

/** GET /auth/me — returns current user profile */
export const getMeRequest = () => api.get('/auth/me');
