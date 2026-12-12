import axios from 'axios';

// Base URL: In local dev, falls back to http://localhost:5000 or Vite proxy
const baseURL = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to automatically attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('quizmaster_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

// Auth Endpoints
export const authAPI = {
  register: (userData) => api.post('/api/auth/register', userData),
  login: (credentials) => api.post('/api/auth/login', credentials),
  getMe: () => api.get('/api/auth/me'),
};

// Quiz Endpoints
export const quizAPI = {
  getAiLimit: () => api.get('/api/quizzes/ai-limit'),
  generateWithAI: (payload) => api.post('/api/quizzes/generate-ai', payload),
  create: (quizData) => api.post('/api/quizzes', quizData),
  getMyQuizzes: () => api.get('/api/quizzes/my-quizzes'),
  getById: (id) => api.get(`/api/quizzes/${id}`),
  update: (id, quizData) => api.put(`/api/quizzes/${id}`, quizData),
  delete: (id) => api.delete(`/api/quizzes/${id}`),
  joinByCode: (code) => api.get(`/api/quizzes/join/${code}`),
  submit: (id, answers) => api.post(`/api/quizzes/${id}/submit`, { answers }),
};

// Result Endpoints
export const resultAPI = {
  getTeacherResults: () => api.get('/api/results/teacher'),
  getStudentResults: () => api.get('/api/results/student'),
  getById: (id) => api.get(`/api/results/${id}`),
};

export default api;
