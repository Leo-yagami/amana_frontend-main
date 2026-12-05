import axios from 'axios';

// When VITE_API_URL is empty, API calls go to the same origin (proxied by Vercel/Vite).
// This is critical for Safari/ITP cookie compatibility on Apple devices.
const API_URL = import.meta.env.VITE_API_URL ?? '';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // REQUIRED: sends HttpOnly cookies with every request
  timeout: 10000, // 10s timeout so hanging or severed connections reject rather than hanging indefinitely
});

/**
 * Request interceptor
 * Adds Authorization header from localStorage token
 */
api.interceptors.request.use(
  (config) => {
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response interceptor
 * Handles 401 by clearing frontend auth state and only redirecting to login on protected routes
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Dispatch a custom event so AuthContext can react and clear user state
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));

      // Only redirect to login if user is currently on a protected route (dashboard or payment)
      const currentPath = window.location.pathname;
      const isProtectedRoute =
        currentPath.startsWith('/dashboard') ||
        currentPath.startsWith('/payment');

      if (isProtectedRoute) {
        window.location.href = `/login?redirectTo=${encodeURIComponent(currentPath)}`;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
