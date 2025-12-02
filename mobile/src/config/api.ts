import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API base URL configuration
// For development:
// - iOS Simulator: use 'http://localhost:3000/api/v1'
// - Android Emulator: use 'http://10.0.2.2:3000/api/v1' (or your machine's IP)
// - Physical devices: use your machine's local IP address (e.g., 'http://192.168.1.16:3000/api/v1')
// To find your IP: run `ifconfig` (Mac/Linux) or `ipconfig` (Windows) and look for your local network IP
const API_BASE_URL = __DEV__
  ? 'http://192.168.1.16:3000/api/v1' // Change this to your machine's IP address for physical devices/emulators
  : 'https://your-production-api.com/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Helper function to recursively convert string booleans to actual booleans
// This fixes issues where PostgreSQL/TypeORM returns booleans as strings
const convertStringBooleans = (obj: any): any => {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(convertStringBooleans);
  }
  
  if (typeof obj === 'object') {
    const converted: any = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        const value = obj[key];
        // Convert string "true"/"false" to boolean
        if (value === 'true' || value === true) {
          converted[key] = true;
        } else if (value === 'false' || value === false) {
          converted[key] = false;
        } else if (typeof value === 'object' && value !== null) {
          converted[key] = convertStringBooleans(value);
        } else {
          converted[key] = value;
        }
      }
    }
    return converted;
  }
  
  return obj;
};

// Response interceptor for error handling and data transformation
apiClient.interceptors.response.use(
  (response) => {
    // Convert string booleans to actual booleans in response data
    if (response.data) {
      response.data = convertStringBooleans(response.data);
    }
    return response;
  },
  async (error) => {
    // Enhanced error logging for network issues
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      console.error('Network Error - Check:', {
        url: error.config?.url,
        baseURL: error.config?.baseURL,
        message: 'Cannot reach backend. Ensure backend is running and API_BASE_URL is correct.',
      });
    }

    if (error.response?.status === 401) {
      // Token expired or invalid
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  },
);

export default apiClient;

