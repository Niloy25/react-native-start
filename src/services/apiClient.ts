import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { store } from '../store';
import { logoutUser } from '../store/authSlice';

const TOKEN_KEY = 'user_auth_token';

export const apiClient = axios.create({
  baseURL: 'https://dummyjson.com',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request Interceptor: Attach Auth Token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn('Failed to retrieve auth token from secure store', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle Global Errors (like 401 Unauthorized)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response) {
      const { status } = error.response;
      
      // Auto-logout user on 401 Unauthorized
      if (status === 401) {
        console.warn('Unauthorized request detected. Logging out user.');
        await store.dispatch(logoutUser());
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
