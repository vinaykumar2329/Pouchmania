import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
};

export const workersAPI = {
  getAll: () => api.get('/workers'),
  getMyProfile: () => api.get('/workers/me'),
  create: (data) => api.post('/workers', data),
  update: (id, data) => api.put(`/workers/${id}`, data),
  delete: (id) => api.delete(`/workers/${id}`),
};

export const workerProductRateAPI = {
  getAll: (params) => api.get('/worker-product-rates', { params }),
  create: (data) => api.post('/worker-product-rates', data),
  update: (id, data) => api.put(`/worker-product-rates/${id}`, data),
  delete: (id) => api.delete(`/worker-product-rates/${id}`),
};

export const productsAPI = {
  getAll: () => api.get('/products'),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

export const materialsAPI = {
  getAll: () => api.get('/materials'),
  create: (data) => api.post('/materials', data),
  update: (id, data) => api.put(`/materials/${id}`, data),
  getPurchases: () => api.get('/materials/purchases'),
  createPurchase: (data) => api.post('/materials/purchases', data),
  updatePurchase: (id, data) => api.put(`/materials/purchases/${id}`, data),
  deletePurchase: (id) => api.delete(`/materials/purchases/${id}`),
};

export const productionAPI = {
  getAll: (params) => api.get('/production', { params }),
  create: (data) => api.post('/production', data),
  update: (id, data) => api.put(`/production/${id}`, data),
  delete: (id) => api.delete(`/production/${id}`),
};

export const salesAPI = {
  getAll: (params) => api.get('/sales', { params }),
  create: (data) => api.post('/sales', data),
  update: (id, data) => api.put(`/sales/${id}`, data),
  delete: (id) => api.delete(`/sales/${id}`),
};

export const expensesAPI = {
  getAll: (params) => api.get('/expenses', { params }),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
};

export const dashboardAPI = {
  getSummary: (params) => api.get('/dashboard/summary', { params }),
  getProductionChart: (params) => api.get('/dashboard/production', { params }),
  getSalesChart: (params) => api.get('/dashboard/sales', { params }),
  getProfitChart: (params) => api.get('/dashboard/profit', { params }),
};

export const reportsAPI = {
  getMonthly: (params) => api.get('/reports/monthly', { params }),
  getProfitLoss: (params) => api.get('/reports/profit-loss', { params }),
  getProfitByMonth: (params) => api.get('/reports/profit', { params }),
  getWorkerReport: (params) => api.get('/reports/workers', { params }),
  getSalesReport: (params) => api.get('/reports/sales', { params }),
  getMaterialReport: (params) => api.get('/reports/materials', { params }),
  getExpenseReport: (params) => api.get('/reports/expenses', { params }),
  exportMonthlyCSV: (params) => api.get('/reports/export/monthly-csv', { params }),
};

export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
};

export const activitiesAPI = {
  getAll: (params) => api.get('/activities', { params }),
};

export default api;
