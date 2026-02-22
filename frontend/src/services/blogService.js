import api from './api';
import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '/api';

const blogService = {
  getBlogs: (params = {}) => api.get('/blogs', { params }),
  getBlogById: (id) => api.get(`/blogs/${id}`),
  createBlog: (formData) =>
    axios.post(`${BASE}/blogs`, formData, {
      withCredentials: true,
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),
  updateBlog: (id, formData) =>
    axios.put(`${BASE}/blogs/${id}`, formData, {
      withCredentials: true,
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),
  deleteBlog: (id) => api.delete(`/blogs/${id}`),
  toggleLike: (id) => api.put(`/blogs/like/${id}`),
  getMyBlogs: () => api.get('/blogs/my-blogs'),
};

export default blogService;
