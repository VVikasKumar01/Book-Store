import axios from 'axios';

// Use relative path for development (proxied by Vite)
// Use absolute URL if VITE_API_URL env var is set (for production)
const API_URL = import.meta.env.VITE_API_URL || '/api';

console.log('[API Service] Initialized with baseURL:', API_URL);

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to attach the token
api.interceptors.request.use(
    (config) => {
        try {
            const userInfo = localStorage.getItem('userInfo');
            if (userInfo) {
                const parsed = JSON.parse(userInfo);
                const { token } = parsed;
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
            }
        } catch (error) {
            console.error('[API Interceptor] Error parsing userInfo from localStorage:', error);
        }
        return config;
    },
    (error) => {
        console.error('[API Interceptor] Request error:', error);
        return Promise.reject(error);
    }
);

// Add a response interceptor for debugging
api.interceptors.response.use(
    (response) => {
        console.log('[API Response] Success:', response.config.url, response.status);
        return response;
    },
    (error) => {
        console.error('[API Response] Error:', {
            url: error.config?.url,
            status: error.response?.status,
            statusText: error.response?.statusText,
            message: error.message,
            data: error.response?.data
        });
        return Promise.reject(error);
    }
);

export default api;
