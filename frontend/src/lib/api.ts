import axios from 'axios';

const resolveApiBaseUrl = () => {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }

  if (typeof window !== 'undefined') {
    const { hostname, origin } = window.location;
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
    return isLocalhost ? 'http://127.0.0.1:5000/api' : `${origin.replace(/\/+$/, '')}/api`;
  }

  return 'http://127.0.0.1:5000/api';
};

const API_BASE_URL = resolveApiBaseUrl();

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const adminToken = localStorage.getItem('adminToken');
  const userToken = localStorage.getItem('userToken');
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
  const isAdminRoute = pathname.startsWith('/admin');
  const token = isAdminRoute ? (adminToken || userToken) : (userToken || adminToken);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 Unauthorized errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthPath = error.config.url.includes('/auth/login') || error.config.url.includes('/users/login');
      if (!isAuthPath) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('userToken');
        localStorage.removeItem('token');
        localStorage.removeItem('adminUser');
        localStorage.removeItem('userData');
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// Auth API (Admin)
export const authAPI = {
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  register: (email, password, name) => apiClient.post('/auth/register', { email, password, name }),
  signupCompany: (companyData) => apiClient.post('/auth/company/signup', companyData),
  getProfile: () => apiClient.get('/auth/profile'),
  updateProfile: (data) => apiClient.put('/auth/profile', data),
  changePassword: (data) => apiClient.put('/auth/change-password', data),
};

// Password Reset API
export const passwordAPI = {
  forgotPassword: (email) => apiClient.post('/password/forgot-password', { email }),
  resetPassword: (token, email, newPassword, confirmPassword) =>
    apiClient.post('/password/reset-password', { token, email, newPassword, confirmPassword }),
  validateToken: (token, email) =>
    apiClient.get('/password/validate-token', { params: { token, email } }),
};

// User API
export const userAPI = {
  register: (data) => apiClient.post('/users/register', data),
  login: (email, password) => apiClient.post('/users/login', { email, password }),
  getProfile: () => apiClient.get('/users/profile'),
  updateProfile: (data) => apiClient.put('/users/profile', data),
};

// Property API
export const propertyAPI = {
  getAll: (params = {}) => apiClient.get('/properties', { params }),
  getById: (id) => apiClient.get(`/properties/${id}`),
  getByType: (type) => apiClient.get(`/properties/type/${type}`),
  getByArea: (area) => apiClient.get(`/properties/area/${area}`),
  create: (data) => apiClient.post('/properties', data),
  update: (id, data) => apiClient.put(`/properties/${id}`, data),
  delete: (id) => apiClient.delete(`/properties/${id}`),
  uploadImages: (id, formData) => apiClient.post(`/properties/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteImage: (id, imageUrl) => apiClient.delete(`/properties/${id}/images/${encodeURIComponent(imageUrl)}`),
};

// Booking API
export const bookingAPI = {
  create: (data) => apiClient.post('/bookings', data),
  getAll: (params = {}) => apiClient.get('/bookings', { params }),
  getById: (id) => apiClient.get(`/bookings/${id}`),
  getByProperty: (propertyId) => apiClient.get(`/bookings/property/${propertyId}`),
  updateStatus: (id, status, notes) => apiClient.put(`/bookings/${id}/status`, { status, notes }),
  markAsCalled: (id, notes) => apiClient.put(`/bookings/${id}/called`, { notes }),
  getTodayBookings: () => apiClient.get('/bookings/today/list'),
  getAssignedBookings: () => apiClient.get('/bookings/employee/assigned'),
  getBookingWithAssignment: (id) => apiClient.get(`/bookings/employee/${id}`),
  assignToEmployee: (id, employeeId) => apiClient.put(`/bookings/${id}/assign`, { employeeId }),
  setFollowUpDate: (id, nextFollowUpDate) => apiClient.put(`/bookings/${id}/followup`, { nextFollowUpDate }),
  bulkUpdate: (bookingIds, data) => apiClient.post('/bookings/bulk/update', { bookingIds, ...data }),
};

// Employee API
export const employeeAPI = {
  create: (data) => apiClient.post('/employees', data),
  getAll: () => apiClient.get('/employees'),
  getProfile: () => apiClient.get('/employees/profile'),
  getDashboardStats: () => apiClient.get('/employees/dashboard/stats'),
  updateStatus: (employeeId, isActive) => apiClient.put(`/employees/${employeeId}/status`, { isActive }),
};

// Task API
export const taskAPI = {
  create: (data) => apiClient.post('/tasks', data),
  getAll: () => apiClient.get('/tasks'),
  getMyTasks: () => apiClient.get('/tasks/my-tasks'),
  getById: (id) => apiClient.get(`/tasks/${id}`),
  getByStatus: (status) => apiClient.get('/tasks/by-status', { params: { status } }),
  updateStatus: (id, status) => apiClient.put(`/tasks/${id}/status`, { status }),
  update: (id, data) => apiClient.put(`/tasks/${id}`, data),
  delete: (id) => apiClient.delete(`/tasks/${id}`),
};

// Deal API
const mapDealStageToApi = (stage) => {
  const normalized = String(stage || '').trim().toLowerCase();
  const stageMap = {
    new: 'New',
    contacted: 'Contacted',
    visited: 'Site Visit Scheduled',
    negotiation: 'Negotiation',
    closed: 'Closed',
  };
  return stageMap[normalized] || stage;
};

export const dealAPI = {
  create: (data) => apiClient.post('/deals', data),
  getAll: (params = {}) => apiClient.get('/deals', { params }),
  getById: (id) => apiClient.get(`/deals/${id}`),
  update: (id, data) => apiClient.put(`/deals/${id}`, data),
  updateStage: (id, stage) =>
    apiClient.patch(`/deals/${id}/stage`, { newStage: mapDealStageToApi(stage) }),
  delete: (id) => apiClient.delete(`/deals/${id}`),
};

// Contact API
export const contactAPI = {
  create: (data) => apiClient.post('/contacts', data),
  getAll: (params = {}) => apiClient.get('/contacts', { params }),
  getById: (id) => apiClient.get(`/contacts/${id}`),
  update: (id, data) => apiClient.put(`/contacts/${id}`, data),
  delete: (id) => apiClient.delete(`/contacts/${id}`),
  logInteraction: (id, interaction) => apiClient.post(`/contacts/${id}/interaction`, interaction),
  convertToDeal: (id) => apiClient.post(`/contacts/${id}/convert-to-deal`, {}),
};

// Site Visit API
export const visitAPI = {
  create: (data) => apiClient.post('/visits', data),
  getAll: (params = {}) => apiClient.get('/visits', { params }),
  getById: (id) => apiClient.get(`/visits/${id}`),
  update: (id, data) => apiClient.put(`/visits/${id}`, data),
  updateStatus: (id, status, data = {}) => {
    const normalized = String(status || '').trim().toLowerCase();
    if (normalized === 'completed') return apiClient.patch(`/visits/${id}/complete`, data);
    if (normalized === 'cancelled') return apiClient.patch(`/visits/${id}/cancel`, data);
    return apiClient.put(`/visits/${id}`, data);
  },
  delete: (id) => apiClient.delete(`/visits/${id}`),
};

// Commission API
export const commissionAPI = {
  create: (data) => apiClient.post('/commissions', data),
  getAll: (params = {}) => apiClient.get('/commissions', { params }),
  getById: (id) => apiClient.get(`/commissions/${id}`),
  update: (id, data) => apiClient.put(`/commissions/${id}`, data),
  updateStatus: (id, status, data = {}) => {
    const normalized = String(status || '').trim().toLowerCase();
    if (normalized === 'approved') return apiClient.patch(`/commissions/${id}/approve`, data);
    if (normalized === 'paid') return apiClient.patch(`/commissions/${id}/pay`, data);
    if (normalized === 'disputed') return apiClient.patch(`/commissions/${id}/dispute`, {
      reason: data.reason || 'Marked as disputed from dashboard',
    });
    return apiClient.put(`/commissions/${id}`, data);
  },
  delete: (id) => apiClient.delete(`/commissions/${id}`),
};

// Lead API
export const leadAPI = {
  create: (data) => apiClient.post('/leads', data),
  createFromBooking: (data) => apiClient.post('/leads/from-booking', data),
  getAll: (params = {}) => apiClient.get('/leads', { params }),
  getById: (id) => apiClient.get(`/leads/${id}`),
  update: (id, data) => apiClient.put(`/leads/${id}`, data),
  delete: (id) => apiClient.delete(`/leads/${id}`),
  updateStage: (id, stage) => apiClient.patch(`/leads/${id}/stage`, { leadStage: stage }),
  qualify: (id) => apiClient.patch(`/leads/${id}/qualify`, {}),
  markAsLost: (id, reason) => apiClient.patch(`/leads/${id}/lost`, { reason }),
  recordInteraction: (id, type, notes) => apiClient.patch(`/leads/${id}/interaction`, { type, notes }),
  assignToEmployee: (id, employeeId) => apiClient.patch(`/leads/${id}/assign`, { employeeId }),
  getByStage: () => apiClient.get('/leads/pipeline/all-stages'),
  getTopLeads: (limit = 10) => apiClient.get('/leads/top', { params: { limit } }),
  addCallLog: (id, data) => apiClient.post(`/leads/${id}/call-log`, data),
  addNote: (id, notes) => apiClient.post(`/leads/${id}/note`, { notes }),
  convertToDeal: (id, data) => apiClient.post(`/leads/${id}/convert`, data),
};

// Automation API
export const automationAPI = {
  create: (data) => apiClient.post('/automation', data),
  getAll: () => apiClient.get('/automation'),
  getById: (id) => apiClient.get(`/automation/${id}`),
  getByTrigger: (trigger) => apiClient.get(`/automation/trigger/${trigger}`),
  update: (id, data) => apiClient.put(`/automation/${id}`, data),
  delete: (id) => apiClient.delete(`/automation/${id}`),
  toggleStatus: (id) => apiClient.put(`/automation/${id}/toggle`, {}),
};

// Analytics API
export const analyticsAPI = {
  getAdminOverview: (startDate, endDate, companyId?) =>
    apiClient.get('/analytics/admin/overview', {
      params: { startDate, endDate, ...(companyId ? { companyId } : {}) },
    }),
  getAnalyticsReports: (period, companyId?) =>
    apiClient.get('/analytics/reports', {
      params: { period, ...(companyId ? { companyId } : {}) },
    }),
  getEmployeePerformance: () => apiClient.get('/analytics/admin/performance'),
  getEmployeeSummary: (startDate, endDate) =>
    apiClient.get('/analytics/employee/summary', { params: { startDate, endDate } }),
  getFollowUpReminders: (employeeId) =>
    apiClient.get('/analytics/employee/followups', { params: { employeeId } }),
};

// Import/Export API
export const importExportAPI = {
  exportLeads: (status, assignedTo, startDate, endDate) =>
    apiClient.get('/data/export/bookings', {
      params: { status, assignedTo, startDate, endDate },
      responseType: 'blob',
    }),
  getExportStats: () => apiClient.get('/data/export/stats'),
  getImportTemplate: () => apiClient.get('/data/import/template', { responseType: 'blob' }),
  importLeads: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/data/import/bookings', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// SuperAdmin API
export const superadminAPI = {
  getCompanies: () => apiClient.get('/superadmin/companies'),
  approveCompany: (id: string) => apiClient.patch(`/superadmin/companies/${id}/approve`),
  rejectCompany: (id: string) => apiClient.patch(`/superadmin/companies/${id}/reject`),
  getIdentities: () => apiClient.get('/superadmin/identities'),
  deleteIdentity: (id: string, type: string) => apiClient.delete(`/superadmin/identities/${id}`, { params: { type } }),
};

// Global Search API
export const searchAPI = {
  global: (q: string) => apiClient.get('/analytics/search', { params: { q } }),
};

export default apiClient;
