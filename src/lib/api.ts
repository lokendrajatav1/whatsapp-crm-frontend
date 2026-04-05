import axios from 'axios';
import { useAuthStore } from '../store/auth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

import { toast } from 'sonner';

// Auto-logout on 401 Unauthorized + Global Error Toast
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.error || error.message || 'An unexpected error occurred';

    if (status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    } else if (status === 429) {
      toast.error('Too many requests! Please slow down and try again in a few minutes.', {
        id: 'api-error-429',
        duration: 5000,
      });
    } else {
      // Show proper error toast with status code
      toast.error(`Error [${status || 'Network'}]: ${message}`, {
        id: `api-error-${status}-${message}`, // Prevent duplicate toasts for same error
      });
    }
    return Promise.reject(error);
  }
);

export default api;
