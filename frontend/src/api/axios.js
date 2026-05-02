import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5001/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT from localStorage to every request
api.interceptors.request.use((config) => {
  // Do not attach any token for admin login
  if (config.url && config.url.startsWith('/admin/login')) {
    return config;
  }
  // Attach adminToken for /admin/* (except /admin/login)
  if (config.url && config.url.startsWith('/admin')) {
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken) {
      config.headers['Authorization'] = `Bearer ${adminToken}`;
    }
    return config;
  }
  // Attach user token for all other requests
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;