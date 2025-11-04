import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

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

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  register: async (username: string, email: string, password: string) => {
    const response = await api.post('/auth/register', { username, email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data.user;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },
};

export const todoService = {
  getAll: async () => {
    const response = await api.get('/todos');
    return response.data.todos;
  },

  getOne: async (id: number) => {
    const response = await api.get(`/todos/${id}`);
    return response.data.todo;
  },

  create: async (data: any) => {
    const response = await api.post('/todos', data);
    return response.data.todo;
  },

  update: async (id: number, data: any) => {
    const response = await api.put(`/todos/${id}`, data);
    return response.data.todo;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/todos/${id}`);
    return response.data;
  },

  share: async (id: number, email: string, permission: 'view' | 'edit') => {
    const response = await api.post(`/todos/${id}/share`, { email, permission });
    return response.data;
  },

  getShared: async (id: number) => {
    const response = await api.get(`/todos/${id}/shared`);
    return response.data.sharedWith;
  },

  removeShare: async (id: number, userId: number) => {
    const response = await api.delete(`/todos/${id}/share/${userId}`);
    return response.data;
  },
};

export const listService = {
  getAll: async () => {
    const response = await api.get('/lists');
    return response.data.lists;
  },

  create: async (data: any) => {
    const response = await api.post('/lists', data);
    return response.data.list;
  },

  update: async (id: number, data: any) => {
    const response = await api.put(`/lists/${id}`, data);
    return response.data.list;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/lists/${id}`);
    return response.data;
  },

  getTodos: async (id: number) => {
    const response = await api.get(`/lists/${id}/todos`);
    return response.data.todos;
  },

  addTodo: async (listId: number, todoId: number) => {
    const response = await api.post(`/lists/${listId}/todos/${todoId}`);
    return response.data;
  },

  share: async (id: number, email: string, permission: 'view' | 'edit') => {
    const response = await api.post(`/lists/${id}/share`, { email, permission });
    return response.data;
  },
};

export default api;
