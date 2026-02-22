import axios from 'axios';
import api from './api';

const BASE = import.meta.env.VITE_API_URL || '/api';

const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (id, data) =>
    axios.put(`${BASE}/users/${id}`, data, {
      withCredentials: true,
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),
  removeAvatar: (id) => api.delete(`/users/${id}/avatar`),
};

export default authService;
