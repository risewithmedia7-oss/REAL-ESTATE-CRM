# 🔗 API INTEGRATION GUIDE - FRONTEND TO BACKEND

**Complete guide to integrating frontend with backend API. All patterns from Estate Luxe Glow.**

---

## 📚 TABLE OF CONTENTS

1. [API Client Setup](#api-client-setup)
2. [Authentication Flow](#authentication-flow)
3. [Making API Requests](#making-api-requests)
4. [Error Handling](#error-handling)
5. [Real-time Updates](#real-time-updates)
6. [File Uploads](#file-uploads)
7. [Pagination & Filtering](#pagination--filtering)
8. [Request/Response Examples](#requestresponse-examples)
9. [Troubleshooting](#troubleshooting)

---

## 🛠️ API CLIENT SETUP

### Step 1: Create Axios Instance

```typescript
// src/lib/axios-config.ts
import axios, { AxiosInstance, AxiosError } from 'axios';

// Create axios instance with defaults
const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export default apiClient;
```

### Step 2: Add Request Interceptor

```typescript
// src/lib/axios-config.ts
// Request Interceptor: Add JWT token to all requests
apiClient.interceptors.request.use(
  (config) => {
    // Try to get token from localStorage
    let token = localStorage.getItem('adminToken');
    
    // Fallback to user token if admin token not found
    if (!token) {
      token = localStorage.getItem('userToken');
    }
    
    // Attach token to Authorization header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add timestamp to prevent caching (optional)
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now()
      };
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
```

### Step 3: Add Response Interceptor

```typescript
// src/lib/axios-config.ts
// Response Interceptor: Handle common errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const message = (error.response?.data as any)?.message || error.message;
    
    // Handle 401 Unauthorized
    if (status === 401) {
      // Clear stored tokens
      localStorage.removeItem('adminToken');
      localStorage.removeItem('userToken');
      localStorage.removeItem('admin');
      localStorage.removeItem('user');
      
      // Redirect to login based on current location
      const currentPath = window.location.pathname;
      if (currentPath.includes('/admin')) {
        window.location.href = '/admin/login';
      } else {
        window.location.href = '/login';
      }
    }
    
    // Handle 403 Forbidden
    if (status === 403) {
      console.error('Access denied:', message);
      // Optionally redirect to unauthorized page
    }
    
    // Handle 404 Not Found
    if (status === 404) {
      console.error('Resource not found:', message);
    }
    
    // Handle 500 Server Error
    if (status && status >= 500) {
      console.error('Server error:', message);
      // Optionally show error page
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
```

### Step 4: Create Environment Variables

```bash
# .env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=Estate Luxe Glow
VITE_ENV=development
```

```bash
# .env.production
VITE_API_URL=https://api.estateluxeglow.com/api
VITE_APP_NAME=Estate Luxe Glow
VITE_ENV=production
```

---

## 🔐 AUTHENTICATION FLOW

### Login Flow

```typescript
// src/lib/api.ts
import apiClient from './axios-config';

export const authAPI = {
  // Admin login
  adminLogin: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  
  // User login
  userLogin: (email: string, password: string) =>
    apiClient.post('/users/login', { email, password }),
  
  // Company signup (multi-user)
  companySignup: (data: any) =>
    apiClient.post('/auth/company/signup', data),
  
  // Logout
  logout: () =>
    apiClient.post('/auth/logout', {}),
  
  // Refresh token
  refreshToken: () =>
    apiClient.post('/auth/refresh-token', {}),
  
  // Verify email
  verifyEmail: (token: string) =>
    apiClient.post('/auth/verify-email', { token })
};
```

### Frontend: Handle Login Response

```typescript
// src/contexts/AuthContext.tsx
import React, { createContext, useState, useEffect } from 'react';
import { authAPI } from '../lib/api';
import apiClient from '../lib/axios-config';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  companyId?: string;
}

interface AuthContextType {
  admin: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<any>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize from localStorage
  useEffect(() => {
    const initAuth = () => {
      const storedToken = localStorage.getItem('adminToken');
      const storedAdmin = localStorage.getItem('admin');
      
      if (storedToken && storedAdmin) {
        setToken(storedToken);
        setAdmin(JSON.parse(storedAdmin));
        
        // Set default Authorization header
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      }
      
      setLoading(false);
    };
    
    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await authAPI.adminLogin(email, password);
      const { token, user } = response.data;
      
      // Store token
      localStorage.setItem('adminToken', token);
      localStorage.setItem('admin', JSON.stringify(user));
      
      // Update state
      setToken(token);
      setAdmin(user);
      
      // Set default header for future requests
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      return { success: true, user };
    } catch (error: any) {
      const message = error.response?.data?.message || 'Login failed';
      return { success: false, message };
    }
  };

  const logout = () => {
    // Clear localStorage
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    
    // Update state
    setToken(null);
    setAdmin(null);
    
    // Remove auth header
    delete apiClient.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        loading,
        login,
        logout,
        isAuthenticated: !!token && !!admin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
```

### Login Component

```tsx
// src/pages/AdminLogin.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [email, setEmail] = useState('admin@estateluxeglow.com');
  const [password, setPassword] = useState('admin_password_123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(email, password);
    
    if (result.success) {
      // Redirect to dashboard
      navigate('/admin/dashboard');
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-6">Admin Login</h1>
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        <p className="mt-4 text-sm text-gray-600">
          Demo: admin@estateluxeglow.com / admin_password_123
        </p>
      </div>
    </div>
  );
};
```

---

## 📡 MAKING API REQUESTS

### 1. Create API Service File

```typescript
// src/lib/api.ts
import apiClient from './axios-config';

// ============ AUTHENTICATION ============
export const authAPI = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password })
};

// ============ PROPERTIES ============
export const propertyAPI = {
  // List properties with filters
  getAll: (params?: any) =>
    apiClient.get('/properties', { params }),
  
  // Get single property
  getById: (id: string) =>
    apiClient.get(`/properties/${id}`),
  
  // Create property
  create: (data: any) =>
    apiClient.post('/properties', data),
  
  // Update property
  update: (id: string, data: any) =>
    apiClient.put(`/properties/${id}`, data),
  
  // Delete property
  delete: (id: string) =>
    apiClient.delete(`/properties/${id}`),
  
  // Upload images
  uploadImages: (propertyId: string, files: File[]) => {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    
    return apiClient.post(
      `/properties/${propertyId}/images`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
  },
  
  // Delete specific image
  deleteImage: (propertyId: string, imageUrl: string) =>
    apiClient.delete(`/properties/${propertyId}/images/${encodeURIComponent(imageUrl)}`),
  
  // Filter by type
  getByType: (type: string) =>
    apiClient.get(`/properties/type/${type}`),
  
  // Filter by area
  getByArea: (area: string) =>
    apiClient.get(`/properties/area/${area}`)
};

// ============ BOOKINGS ============
export const bookingAPI = {
  getAll: (params?: any) =>
    apiClient.get('/bookings', { params }),
  
  getById: (id: string) =>
    apiClient.get(`/bookings/${id}`),
  
  create: (data: any) =>
    apiClient.post('/bookings', data),
  
  update: (id: string, data: any) =>
    apiClient.put(`/bookings/${id}`, data),
  
  updateStatus: (id: string, status: string, notes?: string) =>
    apiClient.put(`/bookings/${id}/status`, { status, notes }),
  
  markCalled: (id: string, calledBy: string) =>
    apiClient.put(`/bookings/${id}/called`, { calledBy }),
  
  delete: (id: string) =>
    apiClient.delete(`/bookings/${id}`),
  
  getTodayBookings: () =>
    apiClient.get('/bookings/today/list'),
  
  getByProperty: (propertyId: string) =>
    apiClient.get(`/bookings/property/${propertyId}`)
};

// ============ CONTACTS ============
export const contactAPI = {
  getAll: (params?: any) =>
    apiClient.get('/contacts', { params }),
  
  getById: (id: string) =>
    apiClient.get(`/contacts/${id}`),
  
  create: (data: any) =>
    apiClient.post('/contacts', data),
  
  update: (id: string, data: any) =>
    apiClient.put(`/contacts/${id}`, data),
  
  partialUpdate: (id: string, data: any) =>
    apiClient.patch(`/contacts/${id}`, data),
  
  delete: (id: string) =>
    apiClient.delete(`/contacts/${id}`),
  
  search: (query: string) =>
    apiClient.get('/contacts/search', { params: { q: query } }),
  
  updateTags: (id: string, tags: string[]) =>
    apiClient.put(`/contacts/${id}/tags`, { tags }),
  
  updateEngagement: (id: string, level: string) =>
    apiClient.put(`/contacts/${id}/engagement`, { engagementLevel: level })
};

// ============ DEALS ============
export const dealAPI = {
  getAll: (params?: any) =>
    apiClient.get('/deals', { params }),
  
  getById: (id: string) =>
    apiClient.get(`/deals/${id}`),
  
  create: (data: any) =>
    apiClient.post('/deals', data),
  
  update: (id: string, data: any) =>
    apiClient.put(`/deals/${id}`, data),
  
  updateStage: (id: string, stage: string) =>
    apiClient.put(`/deals/${id}/stage`, { stage }),
  
  delete: (id: string) =>
    apiClient.delete(`/deals/${id}`),
  
  getByEmployee: (employeeId: string) =>
    apiClient.get(`/deals/employee/${employeeId}`),
  
  getAnalytics: (params?: any) =>
    apiClient.get('/deals/analytics', { params })
};

// ============ COMMISSIONS ============
export const commissionAPI = {
  getAll: (params?: any) =>
    apiClient.get('/commissions', { params }),
  
  getById: (id: string) =>
    apiClient.get(`/commissions/${id}`),
  
  create: (data: any) =>
    apiClient.post('/commissions', data),
  
  update: (id: string, data: any) =>
    apiClient.put(`/commissions/${id}`, data),
  
  approve: (id: string, notes?: string) =>
    apiClient.put(`/commissions/${id}/approve`, { approvalNotes: notes }),
  
  pay: (id: string) =>
    apiClient.put(`/commissions/${id}/pay`, {}),
  
  markDisputed: (id: string) =>
    apiClient.put(`/commissions/${id}/dispute`, {}),
  
  delete: (id: string) =>
    apiClient.delete(`/commissions/${id}`),
  
  getByEmployee: (employeeId: string, params?: any) =>
    apiClient.get(`/commissions/employee/${employeeId}`, { params }),
  
  getPending: () =>
    apiClient.get('/commissions', { params: { status: 'PENDING' } })
};

// ============ TASKS ============
export const taskAPI = {
  getAll: (params?: any) =>
    apiClient.get('/tasks', { params }),
  
  getById: (id: string) =>
    apiClient.get(`/tasks/${id}`),
  
  create: (data: any) =>
    apiClient.post('/tasks', data),
  
  update: (id: string, data: any) =>
    apiClient.put(`/tasks/${id}`, data),
  
  updateStatus: (id: string, status: string) =>
    apiClient.put(`/tasks/${id}/status`, { status }),
  
  delete: (id: string) =>
    apiClient.delete(`/tasks/${id}`),
  
  getMyTasks: (params?: any) =>
    apiClient.get('/tasks/assigned-to-me', { params }),
  
  addComment: (id: string, comment: string) =>
    apiClient.post(`/tasks/${id}/comment`, { comment })
};

// ============ ANALYTICS ============
export const analyticsAPI = {
  getOverview: () =>
    apiClient.get('/analytics'),
  
  getRevenue: (dateRange?: any) =>
    apiClient.get('/analytics/revenue', { params: dateRange }),
  
  getBookings: (dateRange?: any) =>
    apiClient.get('/analytics/bookings', { params: dateRange }),
  
  getConversions: () =>
    apiClient.get('/analytics/conversions'),
  
  getEmployeeStats: (employeeId: string) =>
    apiClient.get(`/analytics/employee/${employeeId}`),
  
  getPropertyStats: (propertyId: string) =>
    apiClient.get(`/analytics/property/${propertyId}`),
  
  getDealAnalytics: () =>
    apiClient.get('/analytics/deals'),
  
  generateReport: (type: string, params?: any) =>
    apiClient.get(`/analytics/report/${type}`, { params })
};

// ============ IMPORT/EXPORT ============
export const importExportAPI = {
  // Validate import file format
  validateImport: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    return apiClient.post('/import/validate', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  
  // Execute import
  executeImport: (file: File, options?: any) => {
    const formData = new FormData();
    formData.append('file', file);
    
    return apiClient.post('/import/execute', formData, {
      params: options,
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  
  // Check import status
  getImportStatus: (jobId: string) =>
    apiClient.get(`/import/status/${jobId}`),
  
  // Export data
  exportData: (dataType: string, format: string = 'csv') =>
    apiClient.get(`/export/${dataType}`, {
      params: { format },
      responseType: 'blob'
    }),
  
  // Queue export
  queueExport: (dataType: string, options?: any) =>
    apiClient.post(`/export/queue`, { dataType, ...options }),
  
  // Get export status
  getExportStatus: (jobId: string) =>
    apiClient.get(`/export/status/${jobId}`)
};

// ============ PASSWORD RESET ============
export const passwordAPI = {
  // Request password reset
  forgotPassword: (email: string) =>
    apiClient.post('/password/forgot-password', { email }),
  
  // Reset password with token
  resetPassword: (email: string, token: string, newPassword: string) =>
    apiClient.post('/password/reset-password', { email, token, newPassword }),
  
  // Validate reset token
  validateToken: (email: string, token: string) =>
    apiClient.get('/password/validate-token', { params: { email, token } })
};

// ============ SITE VISITS ============
export const visitAPI = {
  getAll: (params?: any) =>
    apiClient.get('/visits', { params }),
  
  getById: (id: string) =>
    apiClient.get(`/visits/${id}`),
  
  create: (data: any) =>
    apiClient.post('/visits', data),
  
  update: (id: string, data: any) =>
    apiClient.put(`/visits/${id}`, data),
  
  updateStatus: (id: string, status: string) =>
    apiClient.put(`/visits/${id}/status`, { status }),
  
  addFeedback: (id: string, feedback: any) =>
    apiClient.put(`/visits/${id}/feedback`, feedback),
  
  delete: (id: string) =>
    apiClient.delete(`/visits/${id}`),
  
  getMonthCalendar: (month: string) =>
    apiClient.get(`/visits/calendar/${month}`),
  
  getByProperty: (propertyId: string) =>
    apiClient.get(`/visits/property/${propertyId}`)
};

// ============ NOTIFICATIONS ============
export const notificationAPI = {
  getAll: (params?: any) =>
    apiClient.get('/notifications', { params }),
  
  markAsRead: (id: string) =>
    apiClient.put(`/notifications/${id}/read`, {}),
  
  delete: (id: string) =>
    apiClient.delete(`/notifications/${id}`),
  
  getPreferences: () =>
    apiClient.get('/notification-preferences'),
  
  updatePreferences: (preferences: any) =>
    apiClient.put('/notification-preferences', preferences)
};
```

---

## ❌ ERROR HANDLING

### Structured Error Response

```typescript
// src/lib/errors.ts
import axios, { AxiosError } from 'axios';

export interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string>;
  code?: string;
}

export const handleApiError = (error: unknown): ApiError => {
  if (axios.isAxiosError(error)) {
    const response = error.response?.data as any;
    
    return {
      message: response?.message || error.message || 'An error occurred',
      status: error.response?.status || 500,
      errors: response?.errors,
      code: response?.code
    };
  }
  
  return {
    message: 'An unexpected error occurred',
    status: 500
  };
};

// Usage:
try {
  const response = await propertyAPI.create(data);
} catch (error) {
  const apiError = handleApiError(error);
  console.error('Error:', apiError.message);
  console.error('Status:', apiError.status);
}
```

### Custom Hook for Error Handling

```typescript
// src/hooks/useApi.ts
import { useState } from 'react';
import { handleApiError, ApiError } from '../lib/errors';

interface UseApiOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: ApiError) => void;
}

export const useApi = (options: UseApiOptions = {}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const execute = async (apiCall: Promise<any>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiCall;
      setLoading(false);
      options.onSuccess?.(response.data);
      return response.data;
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError);
      setLoading(false);
      options.onError?.(apiError);
      throw apiError;
    }
  };

  return { execute, loading, error };
};

// Usage:
const { execute, loading, error } = useApi({
  onSuccess: (data) => console.log('Success:', data),
  onError: (error) => console.error('Error:', error.message)
});

const handleSave = async () => {
  try {
    const result = await execute(propertyAPI.create(formData));
    console.log('Property created:', result);
  } catch (error) {
    // Error already handled
  }
};
```

---

## 🔄 REAL-TIME UPDATES (Socket.io)

### Initialize Socket Connection

```typescript
// src/lib/socket.ts
import io, { Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const initializeSocket = (token: string) => {
  socket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000', {
    auth: { token },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
    transports: ['websocket', 'polling']
  });

  // Event listeners
  socket.on('connect', () => {
    console.log('Socket connected');
    socket?.emit('subscribe_notifications', {});
  });

  socket.on('notification', (notification) => {
    console.log('Received notification:', notification);
  });

  socket.on('property_updated', (property) => {
    console.log('Property updated:', property);
  });

  socket.on('deal_stage_changed', (deal) => {
    console.log('Deal stage changed:', deal);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnect = () => {
  socket?.disconnect();
  socket = null;
};

export const emit = (event: string, data: any) => {
  socket?.emit(event, data);
};

export const on = (event: string, callback: (data: any) => void) => {
  socket?.on(event, callback);
};

export const off = (event: string) => {
  socket?.off(event);
};
```

### Use in React App

```tsx
// src/App.tsx
import { useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import { initializeSocket, disconnect } from './lib/socket';

function App() {
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      // Initialize socket when user logs in
      initializeSocket(token);
      
      return () => {
        // Cleanup when component unmounts
        disconnect();
      };
    }
  }, [token]);

  return (
    // App content
    <div>...</div>
  );
}

export default App;
```

### Listen to Real-time Events

```tsx
// src/pages/AdminBookings.tsx
import { useEffect, useState } from 'react';
import { on, off } from '../lib/socket';
import { bookingAPI } from '../lib/api';

export const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    // Fetch initial bookings
    bookingAPI.getAll().then(res => setBookings(res.data));

    // Listen for booking updates
    const handleBookingUpdate = (updatedBooking: any) => {
      setBookings(prev =>
        prev.map(b => b._id === updatedBooking._id ? updatedBooking : b)
      );
    };

    on('booking_updated', handleBookingUpdate);

    return () => {
      off('booking_updated');
    };
  }, []);

  return (
    // Render bookings
    <div>
      {bookings.map(b => <div key={b._id}>{b.visitorName}</div>)}
    </div>
  );
};
```

---

## 📁 FILE UPLOADS (Cloudinary)

### Upload Property Images

```typescript
// src/lib/api.ts - already defined above
export const propertyAPI = {
  uploadImages: (propertyId: string, files: File[]) => {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    
    return apiClient.post(
      `/properties/${propertyId}/images`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
  }
};
```

### Upload Component

```tsx
// src/components/ImageUpload.tsx
import React, { useRef, useState } from 'react';
import { propertyAPI } from '../lib/api';

interface ImageUploadProps {
  propertyId: string;
  onSuccess?: (urls: string[]) => void;
  onError?: (error: any) => void;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  propertyId,
  onSuccess,
  onError
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // Show previews
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviews(prev => [...prev, ...newPreviews]);
    
    // Upload
    handleUpload(files);
  };

  const handleUpload = async (files: File[]) => {
    setUploading(true);
    
    try {
      const response = await propertyAPI.uploadImages(propertyId, files);
      const imageUrls = response.data.urls;
      
      onSuccess?.(imageUrls);
      setPreviews([]);
      
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    } catch (error) {
      onError?.(error);
      setPreviews([]);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileSelect}
        disabled={uploading}
        className="block w-full"
      />
      
      {uploading && <p>Uploading...</p>}
      
      <div className="grid grid-cols-3 gap-4">
        {previews.map((preview, idx) => (
          <img key={idx} src={preview} alt="preview" className="w-full rounded" />
        ))}
      </div>
    </div>
  );
};
```

---

## 📄 PAGINATION & FILTERING

### URL State Management

```typescript
// src/hooks/useQueryParams.ts
import { useSearchParams } from 'react-router-dom';

export const useQueryParams = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const getParam = (key: string) => searchParams.get(key);
  
  const setParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    params.set(key, value);
    setSearchParams(params);
  };
  
  const removeParam = (key: string) => {
    const params = new URLSearchParams(searchParams);
    params.delete(key);
    setSearchParams(params);
  };
  
  const getAllParams = () => Object.fromEntries(searchParams);

  return { getParam, setParam, removeParam, getAllParams };
};
```

### Properties List with Filtering

```tsx
// src/pages/Properties.tsx
import React, { useState, useEffect } from 'react';
import { propertyAPI } from '../lib/api';
import { useQueryParams } from '../hooks/useQueryParams';
import { useQuery } from '@tanstack/react-query';

export const Properties: React.FC = () => {
  const { getParam, setParam, getAllParams } = useQueryParams();
  
  const [filters, setFilters] = useState({
    type: getParam('type') || '',
    priceMin: getParam('priceMin') || '',
    priceMax: getParam('priceMax') || '',
    area: getParam('area') || '',
    page: parseInt(getParam('page') || '1'),
    limit: 20
  });

  // Fetch properties
  const { data, isLoading } = useQuery({
    queryKey: ['properties', filters],
    queryFn: () => propertyAPI.getAll(filters)
  });

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
    setParam(key, value);
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
    setParam('page', String(page));
  };

  if (isLoading) return <div>Loading...</div>;

  const properties = data?.data || [];
  const pagination = data?.pagination || {};

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <select
          value={filters.type}
          onChange={(e) => handleFilterChange('type', e.target.value)}
          className="border rounded px-3 py-2"
        >
          <option value="">All Types</option>
          <option value="House">House</option>
          <option value="Apartment">Apartment</option>
          <option value="Land">Land</option>
        </select>
        
        <input
          type="number"
          placeholder="Min Price"
          value={filters.priceMin}
          onChange={(e) => handleFilterChange('priceMin', e.target.value)}
          className="border rounded px-3 py-2"
        />
        
        <input
          type="number"
          placeholder="Max Price"
          value={filters.priceMax}
          onChange={(e) => handleFilterChange('priceMax', e.target.value)}
          className="border rounded px-3 py-2"
        />
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {properties.map(property => (
          <div key={property._id} className="border rounded p-4">
            <h3 className="font-bold">{property.title}</h3>
            <p className="text-gray-600">${property.price}</p>
            <p className="text-sm text-gray-500">{property.location}</p>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center">
        <span>Page {filters.page} of {pagination.pages || 1}</span>
        <div className="flex gap-2">
          <button
            onClick={() => handlePageChange(filters.page - 1)}
            disabled={filters.page === 1}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Previous
          </button>
          <button
            onClick={() => handlePageChange(filters.page + 1)}
            disabled={filters.page >= pagination.pages}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
```

---

## 📋 REQUEST/RESPONSE EXAMPLES

### Example 1: Create Property

**Request:**
```http
POST /api/properties
Content-Type: application/json
Authorization: Bearer <token>

{
  "title": "Luxury Penthouse",
  "type": "Apartment",
  "price": 1500000,
  "location": "Downtown Core",
  "bedrooms": 3,
  "bathrooms": 2,
  "description": "Modern luxury apartment...",
  "features": ["Gym", "Pool", "Concierge"]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "66374e1234567890abcdef01",
    "title": "Luxury Penthouse",
    "type": "Apartment",
    "price": 1500000,
    "location": "Downtown Core",
    "bedrooms": 3,
    "bathrooms": 2,
    "status": "Available",
    "companyId": "662f5e1234567890abcdef01",
    "createdAt": "2026-04-11T10:30:00Z",
    "updatedAt": "2026-04-11T10:30:00Z"
  }
}
```

### Example 2: Get Properties with Pagination

**Request:**
```http
GET /api/properties?type=Apartment&page=1&limit=20&priceMin=500000&priceMax=2000000
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "66374e1234567890abcdef01",
      "title": "Luxury Penthouse",
      "type": "Apartment",
      "price": 1500000,
      "location": "Downtown Core",
      "status": "Available"
    }
    // ...more properties
  ],
  "pagination": {
    "total": 145,
    "page": 1,
    "limit": 20,
    "pages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Example 3: Update Booking Status

**Request:**
```http
PUT /api/bookings/66374e1234567890abcdef02/status
Content-Type: application/json
Authorization: Bearer <token>

{
  "status": "CALLED",
  "notes": "Customer confirmed interest in property"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "66374e1234567890abcdef02",
    "propertyId": "66374e1234567890abcdef01",
    "visitorName": "John Doe",
    "visitorEmail": "john@example.com",
    "status": "CALLED",
    "calledBy": "662f5e1234567890abcdef05",
    "calledAt": "2026-04-11T14:30:00Z",
    "notes": "Customer confirmed interest in property"
  }
}
```

---

## 🐛 TROUBLESHOOTING

### Issue: 401 Unauthorized on All Requests

**Problem:** Token not being sent in requests

**Solution:**
```typescript
// Check token is saved correctly
console.log('Token:', localStorage.getItem('adminToken'));

// Verify interceptor is working
// Add logging to request interceptor:
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    console.log('Adding token to request:', token ? 'Yes' : 'No');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  }
);
```

### Issue: CORS Error

**Problem:** Cross-origin request blocked

**Solution:**
```typescript
// Check ALLOWED_ORIGINS in backend .env
// Backend should have:
ALLOWED_ORIGINS=http://localhost:8080,http://localhost:3000

// Verify in browser: API response should have correct headers:
Access-Control-Allow-Origin: http://localhost:8080
Access-Control-Allow-Credentials: true
```

### Issue: File Upload Not Working

**Problem:** FormData not transmitted correctly

**Solution:**
```typescript
// Use correct headers:
const formData = new FormData();
formData.append('images', file);

apiClient.post('/properties/:id/images', formData, {
  // Don't set Content-Type header - let browser set it
  // Content-Type will be set to multipart/form-data automatically
  headers: { 'Content-Type': 'multipart/form-data' }  // Wrong!
});

// Correct:
apiClient.post('/properties/:id/images', formData);
// The browser will set correct Content-Type headers
```

### Issue: Token Expired During Session

**Problem:** Token expires but user is still using app

**Solution:** Implement token refresh
```typescript
// backend/server.js
app.post('/auth/refresh-token', (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    
    const newToken = jwt.sign(
      { id: decoded.id, email: decoded.email },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );
    
    res.cookie('token', newToken, { httpOnly: true });
    res.json({ token: newToken });
  } catch (error) {
    res.status(401).json({ message: 'Refresh token expired' });
  }
});

// frontend interceptor
apiClient.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      try {
        const response = await axios.post('/api/auth/refresh-token');
        const newToken = response.data.token;
        localStorage.setItem('adminToken', newToken);
        
        // Retry original request
        error.config.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(error.config);
      } catch (refreshError) {
        // Redirect to login
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);
```

### Issue: Real-time Updates Not Arriving

**Problem:** Socket.io events not received

**Solution:**
```typescript
// Check socket is connected
const socket = getSocket();
console.log('Socket connected:', socket?.connected);

// Verify event listener
socket?.on('booking_updated', (data) => {
  console.log('Received booking_updated:', data);
});

// Check backend emits event after operation
// backend/controllers/bookingController.js
io.to(req.companyId).emit('booking_updated', {
  bookingId: booking._id,
  status
});

// Verify company room is joined
socket?.emit('subscribe_notifications', { companyId });
```

---

**This guide covers 95% of frontend-backend integration scenarios. Refer back to specific examples when implementing features!**
