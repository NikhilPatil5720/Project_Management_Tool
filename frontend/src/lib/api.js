import axios from 'axios';
import { getToken, logout } from '../utils/auth';

// Backend URL
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

const api = axios.create({
  baseURL: API_BASE + '/api',
  headers: { 'Content-Type': 'application/json' }
});

// Attach token to every request
api.interceptors.request.use(config => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global 401 handling
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response && err.response.status === 401) {
      logout();
    }
    return Promise.reject(err);
  }
);

// ----------------------
// Project APIs
export const getProjects = () => api.get('/projects');                  
export const getProject = (id) => api.get(`/projects/${id}`);           
export const createProject = (payload) => api.post('/projects', payload); 
export const getDashboardStats = () => api.get('/dashboard/stats');     

// Board APIs
export const getBoards = (projectId) => api.get(`/projects/${projectId}/boards`);
export const createBoard = (projectId, payload) => api.post(`/projects/${projectId}/boards`, payload);
export const updateBoard = (boardId, payload) => api.put(`/boards/${boardId}`, payload);
export const deleteBoard = (boardId) => api.delete(`/boards/${boardId}`);
export const updateBoardOrder = (projectId, boardIds) => api.put(`/projects/${projectId}/boards/reorder`, { boardIds });

// Task APIs
export const getTasksForBoard = (boardId) => api.get(`/tasks/board/${boardId}`);
export const createTask = (boardId, payload) => api.post(`/tasks/board/${boardId}`, payload);
export const updateTask = (taskId, payload) => api.put(`/tasks/${taskId}`, payload);
export const moveTask = (taskId, payload) => api.put(`/tasks/${taskId}/move`, payload);
export const deleteTask = (taskId) => api.delete(`/tasks/${taskId}`);
export const uploadTaskAttachment = (taskId, formData) => api.post(`/tasks/${taskId}/attachments`, formData, {
  headers: {
    'Content-Type': 'multipart/form-data'
  }
});

// Comment APIs
export const getComments = (taskId) => api.get(`/tasks/${taskId}/comments`);
export const addComment = (taskId, payload) => api.post(`/tasks/${taskId}/comments`, payload);

// Member APIs
export const getProjectMembers = (projectId) => api.get(`/projects/${projectId}/members`);
export const addProjectMember = (projectId, payload) => api.post(`/projects/${projectId}/members`, payload);
export const removeProjectMember = (projectId, userId) => api.delete(`/projects/${projectId}/members/${userId}`);
export const searchUsers = (email) => api.get(`/projects/search-users?email=${encodeURIComponent(email)}`);

// Auth APIs
export const login = (payload) => api.post('/auth/login', payload);
export const register = (payload) => api.post('/auth/register', payload);

// User APIs
export const getUserProfile = () => api.get('/users/profile');
export const updateUserProfile = (payload) => api.put('/users/profile', payload);
export const changePassword = (payload) => api.put('/users/change-password', payload);


export default api;
