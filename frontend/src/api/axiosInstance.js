import axios from 'axios';

// Get API base URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to append JWT token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('brain_tumor_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for unified error handling
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Check if error is due to unauthenticated / token expired
    if (error.response && error.response.status === 401) {
      // Clear storage and trigger logout if needed
      localStorage.removeItem('brain_tumor_token');
      localStorage.removeItem('brain_tumor_user');
      // Redirecting to login could be handled by Context or window location
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register' && window.location.pathname !== '/') {
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
export { API_BASE_URL };
