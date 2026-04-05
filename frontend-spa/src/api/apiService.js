// src/api/apiService.js
import axios from 'axios';
import { useNotifications } from '../composables/useNotifications.js';

const { showNotification } = useNotifications();

// Create an axios instance.
const api = axios.create({
  baseURL: '/api/v1' 
});

// Interceptor to add the auth token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

// Interceptor to handle global errors like rate limiting
api.interceptors.response.use(
  (response) => response, // Do nothing on successful responses
  (error) => {
    if (error.response && error.response.status === 429) {
      showNotification({
        title: 'Rate Limit Exceeded',
        message: error.response.data.message,
        type: 'error'
      });
    }
    
    return Promise.reject(error);
  }
);


export default api;
