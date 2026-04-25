# 💻 CODE ARCHITECTURE PATTERNS - COPY-PASTE READY

**Complete code examples from Estate Luxe Glow that you can adapt directly to your project**

---

## 📁 PROJECT STRUCTURE

### Frontend Structure
```
src/
├── pages/                    # 24 page components
│   ├── Index.tsx
│   ├── Properties.tsx
│   ├── AdminDashboard.tsx
│   ├── AdminProperties.tsx
│   └── ... (20 more pages)
├── components/               # 20+ reusable components
│   ├── AdminLayout.tsx
│   ├── DataTable.tsx
│   ├── KanbanBoard.tsx
│   ├── LoadingSkeleton.tsx
│   └── ... (16+ more)
├── lib/
│   ├── api.ts               # API client with interceptors
│   ├── utils.ts             # Helper functions
│   └── types.ts             # TypeScript types
├── contexts/
│   ├── AuthContext.tsx       # Admin auth
│   ├── UserAuthContext.tsx   # User/Employee auth
│   └── NotificationContext.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useUserAuth.ts
│   └── useNotifications.ts
├── styles/
│   └── globals.css
└── App.tsx                   # Main app with routes
```

### Backend Structure
```
backend/src/
├── routes/                   # 17 API route files
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── propertyRoutes.js
│   └── ... (14 more)
├── models/                   # 15 MongoDB models
│   ├── Admin.js
│   ├── User.js
│   ├── Property.js
│   └── ... (12 more)
├── controllers/              # Handler functions
│   ├── authController.js
│   ├── propertyController.js
│   └── ... (etc)
├── middleware/               # Express middleware
│   ├── auth.js               # JWT verification
│   ├── errorHandler.js
│   ├── validateRequest.js
│   └── rateLimiter.js
├── config/
│   ├── database.js           # MongoDB connection
│   └── cloudinary.js         # Image upload config
└── server.js                 # Express app setup
```

---

## 🔐 AUTHENTICATION PATTERNS

### 1. JWT Token Generation & Validation

#### Backend: Generate Token
```javascript
// backend/src/controllers/authController.js
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateToken = (user) => {
  const token = jwt.sign(
    {
      id: user._id,
      email: user.email,
      type: user.type || 'user', // admin or user
      role: user.role,
      companyId: user.companyId,
      permissions: user.permissions || []
    },
    process.env.JWT_SECRET,
    { 
      expiresIn: '30d',
      algorithm: 'HS256'
    }
  );
  return token;
};

// Login endpoint
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = await Admin.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Generate token
    const token = generateToken(user);
    
    // Return with httpOnly cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });
    
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Password hashing on registration
exports.register = async (req, res) => {
  try {
    const { email, password, name } = req.body;
    
    // Check if user exists
    let user = await Admin.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create user
    user = new Admin({
      email,
      name,
      password: hashedPassword,
      role: 'admin'
    });
    
    await user.save();
    
    const token = generateToken(user);
    res.json({ success: true, token, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

#### Backend: Authentication Middleware
```javascript
// backend/src/middleware/auth.js
const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
  try {
    // Extract token from header or cookie
    const token = 
      req.headers.authorization?.split(' ')[1] ||
      req.cookies.token ||
      req.headers['x-access-token'];
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Attach to request
    req.user = decoded;
    req.userId = decoded.id;
    req.companyId = decoded.companyId;
    req.userRole = decoded.role;
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    res.status(401).json({ message: 'Invalid token' });
  }
};

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.userRole)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
};

module.exports = { authenticate, authorize };
```

#### Frontend: Auth Context
```javascript
// src/contexts/AuthContext.tsx
import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem('adminToken');
    const storedAdmin = localStorage.getItem('admin');
    
    if (storedToken && storedAdmin) {
      setToken(storedToken);
      setAdmin(JSON.parse(storedAdmin));
      
      // Set default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }
    
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/login', { 
        email, 
        password 
      });
      
      const { token, user } = response.data;
      
      // Store in localStorage
      localStorage.setItem('adminToken', token);
      localStorage.setItem('admin', JSON.stringify(user));
      
      // Set state
      setToken(token);
      setAdmin(user);
      
      // Set default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      return { success: true, user };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    setToken(null);
    setAdmin(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ admin, token, loading, login, logout }}>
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

#### Frontend: API Client with Interceptor
```javascript
// src/lib/api.ts
import axios, { AxiosInstance } from 'axios';

const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor: Add token to all requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken') || 
                  localStorage.getItem('userToken');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Handle 401 errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('adminToken');
      localStorage.removeItem('userToken');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

---

## 🗄️ MULTI-TENANT DATA ISOLATION PATTERN

### Backend: Enforce Tenant Filtering
```javascript
// backend/src/controllers/propertyController.js
const Property = require('../models/Property');

// Get all properties (filtered by company)
exports.getProperties = async (req, res) => {
  try {
    // ALWAYS filter by companyId from JWT token
    const query = { companyId: req.companyId };
    
    // Add additional filters from query params
    if (req.query.type) query.type = req.query.type;
    if (req.query.status) query.status = req.query.status;
    
    // Get pagination params
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    // Execute query with pagination
    const properties = await Property
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    
    const total = await Property.countDocuments(query);
    
    res.json({
      success: true,
      data: properties,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create property (auto-attach to company)
exports.createProperty = async (req, res) => {
  try {
    const { title, type, price, location, bedrooms, bathrooms } = req.body;
    
    const property = new Property({
      title,
      type,
      price,
      location,
      bedrooms,
      bathrooms,
      companyId: req.companyId,  // ← CRITICAL: From JWT
      createdBy: req.userId
    });
    
    await property.save();
    res.status(201).json({ success: true, data: property });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update property (verify ownership)
exports.updateProperty = async (req, res) => {
  try {
    const { id } = req.params;
    
    // CRITICAL: Verify property belongs to user's company
    const property = await Property.findOne({
      _id: id,
      companyId: req.companyId  // ← Prevents cross-company access
    });
    
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }
    
    // Update fields
    Object.assign(property, req.body);
    await property.save();
    
    res.json({ success: true, data: property });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

### Backend: Multi-tenant Middleware
```javascript
// backend/src/middleware/multiTenant.js
const verifyCompanyAccess = (req, res, next) => {
  // Ensure user has a valid company association
  if (!req.companyId) {
    return res.status(403).json({ message: 'No company associated' });
  }
  
  // Attach to all queries
  req.tenantQuery = { companyId: req.companyId };
  
  next();
};

module.exports = { verifyCompanyAccess };

// Usage in routes:
// router.get('/properties', authenticate, verifyCompanyAccess, getProperties);
```

---

## 📊 CRUD OPERATIONS PATTERN

### Backend: Complete CRUD Example (Properties)
```javascript
// backend/src/controllers/propertyController.js
const Property = require('../models/Property');
const cloudinary = require('cloudinary').v2;

// CREATE
exports.create = async (req, res) => {
  try {
    const { title, type, price, location, bedrooms, bathrooms, description, features } = req.body;
    
    // Validate
    if (!title || !type || !price || !location) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    const property = new Property({
      title,
      type,
      price,
      location,
      bedrooms,
      bathrooms,
      description,
      features: features || [],
      status: 'Available',
      companyId: req.companyId,
      createdBy: req.userId
    });
    
    await property.save();
    res.status(201).json({ success: true, data: property });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// READ (single)
exports.getById = async (req, res) => {
  try {
    const property = await Property.findOne({
      _id: req.params.id,
      companyId: req.companyId
    });
    
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }
    
    res.json({ success: true, data: property });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// READ (list)
exports.getAll = async (req, res) => {
  try {
    const { type, status, area, priceMin, priceMax, page = 1, limit = 20 } = req.query;
    
    const query = { companyId: req.companyId };
    
    if (type) query.type = type;
    if (status) query.status = status;
    if (area) query.area = area;
    if (priceMin || priceMax) {
      query.price = {};
      if (priceMin) query.price.$gte = parseInt(priceMin);
      if (priceMax) query.price.$lte = parseInt(priceMax);
    }
    
    const skip = (page - 1) * limit;
    const properties = await Property
      .find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    
    const total = await Property.countDocuments(query);
    
    res.json({
      success: true,
      data: properties,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE
exports.update = async (req, res) => {
  try {
    const property = await Property.findOne({
      _id: req.params.id,
      companyId: req.companyId
    });
    
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }
    
    // Update allowed fields only
    const allowedFields = ['title', 'type', 'price', 'location', 'bedrooms', 'bathrooms', 'description', 'status'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        property[field] = req.body[field];
      }
    });
    
    property.updatedAt = new Date();
    await property.save();
    
    res.json({ success: true, data: property });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE
exports.delete = async (req, res) => {
  try {
    const property = await Property.findOne({
      _id: req.params.id,
      companyId: req.companyId
    });
    
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }
    
    // Delete images from Cloudinary if any
    if (property.images && property.images.length > 0) {
      for (const imageUrl of property.images) {
        try {
          // Extract public_id from URL
          const publicId = imageUrl.split('/').pop().split('.')[0];
          await cloudinary.uploader.destroy(publicId);
        } catch (err) {
          console.error('Error deleting image:', err);
        }
      }
    }
    
    await Property.deleteOne({ _id: req.params.id });
    
    res.json({ success: true, message: 'Property deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

### Frontend: CRUD API Client
```typescript
// src/lib/api.ts
import apiClient from './axios-config';

interface Property {
  _id?: string;
  title: string;
  type: string;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  description?: string;
}

export const propertyAPI = {
  // Create
  create: (data: Property) => 
    apiClient.post('/properties', data),
  
  // Read single
  getById: (id: string) => 
    apiClient.get(`/properties/${id}`),
  
  // Read all
  getAll: (params?: any) => 
    apiClient.get('/properties', { params }),
  
  // Update
  update: (id: string, data: Partial<Property>) => 
    apiClient.put(`/properties/${id}`, data),
  
  // Delete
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
  
  // Delete image
  deleteImage: (propertyId: string, imageUrl: string) =>
    apiClient.delete(`/properties/${propertyId}/images/${encodeURIComponent(imageUrl)}`)
};
```

### Frontend: React Component Using CRUD
```tsx
// src/pages/AdminProperties.tsx
import React, { useState, useEffect } from 'react';
import { propertyAPI } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { DataTable } from '../components/DataTable';
import { useQuery, useMutation } from '@tanstack/react-query';

export const AdminProperties = () => {
  const { admin } = useAuth();
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});

  // Fetch properties
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['properties'],
    queryFn: () => propertyAPI.getAll({ limit: 50 })
  });

  // Create/Update mutation
  const { mutate: saveProperty, isLoading: isSaving } = useMutation({
    mutationFn: (data) => 
      editingId 
        ? propertyAPI.update(editingId, data)
        : propertyAPI.create(data),
    onSuccess: () => {
      refetch();
      setEditingId(null);
      setFormData({});
    }
  });

  // Delete mutation
  const { mutate: deleteProperty } = useMutation({
    mutationFn: (id) => propertyAPI.delete(id),
    onSuccess: () => refetch()
  });

  const handleSave = () => {
    saveProperty(formData);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this property?')) {
      deleteProperty(id);
    }
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      {/* Forms hidden for brevity */}
      
      {/* Properties Table */}
      <DataTable
        data={data?.data || []}
        columns={[
          { key: 'title', label: 'Title' },
          { key: 'type', label: 'Type' },
          { key: 'price', label: 'Price' },
          { key: 'location', label: 'Location' },
        ]}
        onEdit={(row) => {
          setEditingId(row._id);
          setFormData(row);
        }}
        onDelete={(row) => handleDelete(row._id)}
      />
    </div>
  );
};
```

---

## 🔄 WORKFLOW PATTERNS

### 1. Booking Status Workflow
```javascript
// backend/src/models/Booking.js
const bookingSchema = new Schema({
  propertyId: { type: ObjectId, ref: 'Property', required: true },
  contactInfo: {
    name: String,
    email: String,
    phone: String
  },
  preferredDate: Date,
  preferredTime: String,
  status: {
    type: String,
    enum: ['PENDING', 'CALLED', 'SCHEDULED', 'COMPLETED', 'CANCELLED'],
    default: 'PENDING'
  },
  notes: String,
  calledBy: { type: ObjectId, ref: 'Admin' },
  calledAt: Date,
  companyId: { type: ObjectId, ref: 'Company', required: true }
}, { timestamps: true });

// backend/src/controllers/bookingController.js
exports.updateStatus = async (req, res) => {
  try {
    const { status, notes, calledBy } = req.body;
    
    const booking = await Booking.findOne({
      _id: req.params.id,
      companyId: req.companyId
    });
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Handle status transitions
    if (status === 'CALLED') {
      booking.calledBy = calledBy || req.userId;
      booking.calledAt = new Date();
    }
    
    booking.status = status;
    if (notes) booking.notes = notes;
    
    await booking.save();
    
    // Emit Socket.io event for real-time updates
    io.to(req.companyId).emit('booking_updated', {
      bookingId: booking._id,
      status,
      message: `Booking status changed to ${status}`
    });
    
    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

### 2. Commission Approval Workflow
```javascript
// backend/src/controllers/commissionController.js
exports.approveCommission = async (req, res) => {
  try {
    const { approvalNotes } = req.body;
    
    const commission = await Commission.findOne({
      _id: req.params.id,
      companyId: req.companyId
    });
    
    if (!commission) {
      return res.status(404).json({ message: 'Commission not found' });
    }
    
    // Workflow: PENDING → APPROVED
    if (commission.status !== 'PENDING') {
      return res.status(400).json({ message: 'Commission cannot be approved' });
    }
    
    commission.status = 'APPROVED';
    commission.approvalNotes = approvalNotes;
    commission.approvedBy = req.userId;
    commission.approvedAt = new Date();
    
    await commission.save();
    
    // Notify employee
    const notification = new Notification({
      userId: commission.employeeId,
      type: 'commission_approved',
      title: 'Commission Approved',
      message: `Your commission of $${commission.amount} has been approved`,
      companyId: req.companyId
    });
    await notification.save();
    
    // Emit Socket.io event
    io.to(`user_${commission.employeeId}`).emit('commission_approved', {
      commissionId: commission._id,
      amount: commission.amount
    });
    
    res.json({ success: true, data: commission });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.payCommission = async (req, res) => {
  try {
    const commission = await Commission.findOne({
      _id: req.params.id,
      companyId: req.companyId
    });
    
    if (!commission) {
      return res.status(404).json({ message: 'Commission not found' });
    }
    
    // Workflow: APPROVED → PAID
    if (commission.status !== 'APPROVED') {
      return res.status(400).json({ message: 'Commission must be approved first' });
    }
    
    commission.status = 'PAID';
    commission.paidAt = new Date();
    commission.paidBy = req.userId;
    
    await commission.save();
    
    // Notify employee
    const notification = new Notification({
      userId: commission.employeeId,
      type: 'commission_paid',
      title: 'Commission Paid',
      message: `Your commission of $${commission.amount} has been paid`,
      companyId: req.companyId
    });
    await notification.save();
    
    // Emit event
    io.to(`user_${commission.employeeId}`).emit('commission_paid', {
      commissionId: commission._id,
      amount: commission.amount,
      paidAt: commission.paidAt
    });
    
    res.json({ success: true, data: commission });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

---

## 🎨 REACT COMPONENT PATTERNS

### 1. Data Table Component
```tsx
// src/components/DataTable.tsx
import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface Column {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: any) => React.ReactNode;
}

interface DataTableProps {
  data: any[];
  columns: Column[];
  onEdit?: (row: any) => void;
  onDelete?: (row: any) => void;
  isLoading?: boolean;
}

export const DataTable: React.FC<DataTableProps> = ({
  data,
  columns,
  onEdit,
  onDelete,
  isLoading
}) => {
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Sort data
  let sortedData = [...data];
  if (sortBy) {
    sortedData.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // Paginate
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const pageStart = (currentPage - 1) * itemsPerPage;
  const pageEnd = pageStart + itemsPerPage;
  const displayData = sortedData.slice(pageStart, pageEnd);

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full">
          <thead className="bg-gray-100 border-b">
            <tr>
              {columns.map(col => (
                <th 
                  key={col.key}
                  className="px-4 py-3 text-left font-semibold cursor-pointer"
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center gap-2">
                    {col.label}
                    {col.sortable && sortBy === col.key && (
                      sortOrder === 'asc' ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                    )}
                  </div>
                </th>
              ))}
              <th className="px-4 py-3 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayData.map(row => (
              <tr key={row._id} className="border-b hover:bg-gray-50">
                {columns.map(col => (
                  <td key={col.key} className="px-4 py-3">
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {onEdit && (
                      <button
                        onClick={() => onEdit(row)}
                        className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                      >
                        Edit
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={() => onDelete(row)}
                        className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-600">
          Page {currentPage} of {totalPages} ({sortedData.length} total)
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Previous
          </button>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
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

### 2. Form Validation Pattern
```tsx
// src/lib/validation.ts
import { z } from 'zod';

export const PropertySchema = z.object({
  title: z.string()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must not exceed 100 characters'),
  
  type: z.enum(['House', 'Apartment', 'Land', 'Commercial', 'Villa'], {
    errorMap: () => ({ message: 'Invalid property type' })
  }),
  
  price: z.number()
    .positive('Price must be positive')
    .max(50000000, 'Price too high'),
  
  location: z.string()
    .min(3, 'Location must be at least 3 characters'),
  
  bedrooms: z.number()
    .int('Bedrooms must be whole number')
    .nonnegative('Bedrooms cannot be negative')
    .max(20, 'Too many bedrooms'),
  
  bathrooms: z.number()
    .int('Bathrooms must be whole number')
    .nonnegative('Bathrooms cannot be negative')
    .max(20, 'Too many bathrooms'),
  
  description: z.string().optional(),
  features: z.array(z.string()).optional()
});

export type PropertyFormData = z.infer<typeof PropertySchema>;

// src/pages/AdminProperties.tsx
import { PropertySchema, PropertyFormData } from '../lib/validation';

export const AdminProperties = () => {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState<PropertyFormData>({});

  const handleSave = async () => {
    try {
      // Validate
      const validated = PropertySchema.parse(formData);
      
      // Send to API
      await propertyAPI.create(validated);
      
      setErrors({});
      // Success...
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          const path = err.path.join('.');
          fieldErrors[path] = err.message;
        });
        setErrors(fieldErrors);
      }
    }
  };

  return (
    <form className="space-y-4">
      <div>
        <label>Title</label>
        <input
          value={formData.title || ''}
          onChange={(e) => setFormData({...formData, title: e.target.value})}
          className={`w-full border rounded p-2 ${errors.title ? 'border-red-500' : ''}`}
        />
        {errors.title && <p className="text-red-500 text-sm">{errors.title}</p>}
      </div>
      
      {/* More fields... */}
      
      <button onClick={handleSave} className="bg-blue-500 text-white px-4 py-2 rounded">
        Save Property
      </button>
    </form>
  );
};
```

### 3. Custom Hook Pattern
```typescript
// src/hooks/useFetch.ts
import { useState, useEffect } from 'react';
import apiClient from '../lib/axios-config';

export const useFetch = <T,>(url: string) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await apiClient.get(url);
        setData(response.data.data);
        setError(null);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [url]);

  return { data, loading, error };
};

// Usage:
// const { data: properties, loading } = useFetch('/properties');
```

---

## 🔌 SOCKET.IO REAL-TIME PATTERN

### Backend: Set up Socket.io
```javascript
// backend/server.js
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Middleware: Authenticate socket connections
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    socket.companyId = decoded.companyId;
    socket.userRole = decoded.role;
    next();
  } catch (error) {
    next(new Error('Authentication failed'));
  }
});

// Handle connections
io.on('connection', (socket) => {
  console.log('User connected:', socket.userId);
  
  // Join company room for broadcasts
  socket.join(`company_${socket.companyId}`);
  
  // Subscribe to notifications
  socket.on('subscribe_notifications', (data) => {
    socket.join(`notifications_${socket.userId}`);
  });
  
  // Handle events
  socket.on('new_booking', (data) => {
    // Broadcast to all company members
    io.to(`company_${socket.companyId}`).emit('notification', {
      type: 'booking',
      message: `New booking from ${data.customerName}`,
      data
    });
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.userId);
  });
});

// Make io accessible to routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

server.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});

module.exports = { io, server };
```

### Frontend: Socket.io Client
```typescript
// src/lib/socket.ts
import io, { Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const initializeSocket = (token: string) => {
  socket = io(import.meta.env.VITE_API_URL, {
    auth: { token },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5
  });

  socket.on('connect', () => {
    console.log('Socket connected');
    socket?.emit('subscribe_notifications', {});
  });

  socket.on('notification', (notification) => {
    console.log('New notification:', notification);
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnect = () => {
  socket?.disconnect();
  socket = null;
};

// src/contexts/NotificationContext.tsx
import { useEffect } from 'react';
import { initializeSocket, getSocket } from '../lib/socket';

export const NotificationProvider = ({ children }) => {
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      const socket = initializeSocket(token);
      
      socket.on('notification', (data) => {
        // Update notification state
        // Show toast
      });
    }
  }, []);

  return children;
};
```

---

## 📈 PAGINATION & FILTERING PATTERN

```javascript
// backend/src/utils/pagination.js
const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, parseInt(query.limit) || 20);
  const skip = (page - 1) * limit;
  
  return { page, limit, skip };
};

const buildResponse = (data, total, page, limit) => {
  return {
    success: true,
    data,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1
    }
  };
};

// Usage:
exports.getProperties = async (req, res) => {
  const { skip, page, limit } = parsePagination(req.query);
  const query = { companyId: req.companyId };
  
  // Add filters
  if (req.query.type) query.type = req.query.type;
  if (req.query.priceMin) query.price = {$gte: parseInt(req.query.priceMin)};
  
  const properties = await Property.find(query).skip(skip).limit(limit);
  const total = await Property.countDocuments(query);
  
  res.json(buildResponse(properties, total, page, limit));
};
```

---

## 🛡️ ERROR HANDLING PATTERN

```javascript
// backend/src/middleware/errorHandler.js
const errorHandler = (err, req, res, next) => {
  console.error(err);
  
  // Validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: Object.keys(err.errors).map(key => ({
        field: key,
        message: err.errors[key].message
      }))
    });
  }
  
  // Authentication errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
  
  // Database errors
  if (err.code === 11000) { // Duplicate key
    const field = Object.keys(err.keyPattern)[0];
    return res.status(400).json({
      success: false,
      message: `${field} already exists`
    });
  }
  
  // Default error
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
};

// Usage:
app.use(errorHandler);
```

```tsx
// src/components/ErrorBoundary.tsx
import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught:', error, errorInfo);
    // Log to error reporting service
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 bg-red-50 border border-red-200 rounded">
          <h1 className="text-red-800 font-bold">Something went wrong</h1>
          <p className="text-red-600 mt-2">{this.state.error?.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

---

**All code examples are production-ready and directly from Estate Luxe Glow. Adapt them to your project's specific needs!**
