import axios from 'axios';

export const api = axios.create({
  // In production VITE_API_URL points at the Render backend (e.g. https://flowforge-api.onrender.com).
  // In dev it is empty so Vite's proxy handles /api.
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add Authorization header with JWT token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('flowforge_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});
