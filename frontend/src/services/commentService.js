import api from './api';

const commentService = {
  addComment: (blogId, data) => api.post(`/comments/${blogId}`, data),
  updateComment: (id, data) => api.put(`/comments/${id}`, data),
  deleteComment: (id) => api.delete(`/comments/${id}`),
};

export default commentService;
