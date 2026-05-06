import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'https://frauddetection2-production.up.railway.app';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('examguard_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Redirect to login on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('examguard_user');
      localStorage.removeItem('examguard_token');
      window.location.replace('/login');
    }
    return Promise.reject(error);
  }
);

export default api;
