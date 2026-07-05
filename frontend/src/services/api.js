import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const dashboardService = {
    getStats: () => apiClient.get('/dashboard/stats'),
};

export const floodService = {
    predictRisk: (data) => apiClient.post('/flood/predict', data),
};

export const shelterService = {
    getShelters: () => apiClient.get('/shelter/allocate'),
};

export const routeService = {
    optimizeRoute: (routeData) => apiClient.post('/route/optimize', routeData),
};

export const explainService = {
    getShapValues: () => apiClient.get('/explain/shap'),
    getLimeValues: (data) => apiClient.post('/explain/lime', data),
};

export default apiClient;