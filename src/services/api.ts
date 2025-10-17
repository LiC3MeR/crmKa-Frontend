// @ts-ignore - axios types
import axios from 'axios';

const API_URL = 'http://192.168.1.41:8001';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config: any) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
  (response: any) => response,
  (error: any) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: async (data: { email: string; password: string; name: string }) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  login: async (data: { email: string; password: string }) => {
    const response = await api.post('/auth/login', data);
    if (response.data.accessToken) {
      localStorage.setItem('token', response.data.accessToken);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },
};

// Bots API
export const botsAPI = {
  getAll: async () => {
    const response = await api.get('/bots');
    return response.data;
  },

  getOne: async (id: string) => {
    const response = await api.get(`/bots/${id}`);
    return response.data;
  },

  create: async (data: { name: string; description?: string }) => {
    const response = await api.post('/bots', data);
    return response.data;
  },

  update: async (id: string, data: { name?: string; description?: string; flowData?: any }) => {
    const response = await api.patch(`/bots/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/bots/${id}`);
    return response.data;
  },

  activate: async (id: string, isActive: boolean) => {
    const response = await api.patch(`/bots/${id}/activate`, { isActive });
    return response.data;
  },
};

// Telegram API
export const telegramAPI = {
  start: async (botId: string) => {
    const response = await api.post(`/telegram/${botId}/start`);
    return response.data;
  },

  stop: async (botId: string) => {
    const response = await api.post(`/telegram/${botId}/stop`);
    return response.data;
  },

  test: async (botId: string, message: string, currentNodeId?: string) => {
    const response = await api.post(`/telegram/${botId}/test`, { message, currentNodeId });
    return response.data;
  },
};

export default api;

