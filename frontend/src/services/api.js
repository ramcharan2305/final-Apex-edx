import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
};

// Study endpoints
export const studyAPI = {
  getStudyMaterial: (data) => api.post('/roadmap/study', data),
};

// Roadmap endpoints
export const roadmapAPI = {
  generateRoadmap: (data) => api.post('/roadmap/generate', data),
  getRoadmap: () => api.get('/roadmap'),
  getAllRoadmaps: () => api.get('/roadmap/all'),
  generateQuiz: (data) => api.post('/roadmap/quiz', data),
  deleteRoadmap: (id) => api.delete(`/roadmap/${id}`),
};

// Quiz endpoints
export const quizAPI = {
  submitQuiz: (data) => api.post('/quiz/submit', data),
  getQuizHistory: () => api.get('/quiz/history'),
  getQuizStats: () => api.get('/quiz/stats'),
};

// Dashboard endpoints
export const dashboardAPI = {
  getDashboard: (roadmapId) =>
    roadmapId ? api.get('/dashboard', { params: { roadmapId } }) : api.get('/dashboard'),
  updateProgress: (data) => api.post('/dashboard/progress', data),
  getStats: () => api.get('/dashboard/stats'),
};

export default api;
