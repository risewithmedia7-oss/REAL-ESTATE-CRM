# Technical Implementation Guide - File-by-File Changes

**Purpose:** Exact code changes needed for each file  
**Audience:** Developers implementing the fixes  
**Format:** File → Issue → Current Code → New Code → Effort

---

## PHASE 1: CRITICAL SECURITY FIXES (3-4 hours)

### 1. backend/src/models/User.js

**Issue #1: Global Email Uniqueness Breaks Multi-Tenancy**

**Current Code (Line ~10-15):**
```javascript
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, required: true, unique: true },  // ❌ WRONG
  phone: String,
  // ...
});
```

**Change to:**
```javascript
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, required: true },  // ✅ CORRECT: unique per company
  phone: String,
  // ...
});

// Add AFTER schema definition (around line 50):
userSchema.index({ companyId: 1, email: 1 }, { unique: true });
```

**Migration needed?** YES
```javascript
// In MongoDB console:
db.users.dropIndex("email_1");  // Drop old global unique index
db.users.createIndex({ companyId: 1, email: 1 }, { unique: true });
```

**Effort:** 15 min

---

### 2. backend/src/models/Admin.js

**Issue:** Same email uniqueness problem

**Current Code (Line ~5-10):**
```javascript
const adminSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },  // ❌ WRONG
  password: { type: String, required: true },
  // ...
});
```

**Change to:**
```javascript
const adminSchema = new mongoose.Schema({
  email: { type: String, required: true },  // ✅ CORRECT
  password: { type: String, required: true },
  // ...
});

// Add index:
adminSchema.index({ companyId: 1, email: 1 }, { unique: true });
```

**Effort:** 15 min

---

### 3. backend/src/server.js

**Issue #1: Missing Security Headers**

**Add at top (after imports):**
```javascript
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
```

**Add BEFORE middleware block (around line 20):**
```javascript
// Security middleware - MUST BE FIRST
app.use(helmet());

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 5,                      // 5 requests per window
  message: 'Too many auth attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

const apiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,  // 1 hour
  max: 100,                   // 100 requests per hour
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/api/health';
  }
});

// CORS configuration
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || [
    'http://localhost:8080',
    'http://localhost:5173'
  ],
  credentials: true,
  optionsSuccessStatus: 200
}));
```

**Apply rate limiting (after middleware, before routes):**
```javascript
// Auth rate limiting
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/company/signup', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/auth/reset-password', authLimiter);

// General API rate limiting
app.use('/api/', apiLimiter);
```

**Add to .env:**
```env
ALLOWED_ORIGINS=http://localhost:8080,http://localhost:5173,https://yourdomain.com
```

**Effort:** 30 min

---

### 4. backend/.env File

**Issue:** Hardcoded credentials exposed

**Current:** Credentials hardcoded in `backend/src/config/credentials.js`

**New .env file content:**
```env
# Database
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/estate-luxe-glow

# Server
PORT=5000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:8080,http://localhost:5173

# Auth
JWT_SECRET=your-very-secure-random-secret-key-here-min-32-chars
JWT_EXPIRY=24h

# Admin Credentials (for seeding only)
ADMIN_EMAIL=admin@estateluxeglow.com
ADMIN_PASSWORD=admin_password_123
ADMIN_NAME=Admin User

# Employee Default
EMPLOYEE_DEFAULT_PASSWORD=employee_default_123

# Email Service (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SENDER_EMAIL=noreply@estateluxeglow.com

# Stripe (for future payments)
STRIPE_SECRET_KEY=sk_test_xxx

# Environment
LOG_LEVEL=debug
```

**Create .env.example (for Git):**
```env
# Copy from .env but with placeholder values
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster.mongodb.net/estate-luxe-glow
JWT_SECRET=your-secret-key-here
ADMIN_PASSWORD=your-secure-password
# ... etc
```

**Update backend/.gitignore:**
```
.env
.env.local
.env.*.local
```

**Update backend/src/config/credentials.js:**
```javascript
export const getAdminCredentials = () => ({
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
  name: process.env.ADMIN_NAME,
});

export const getEmployeeDefaultPassword = () => {
  return process.env.EMPLOYEE_DEFAULT_PASSWORD;
};
```

**Effort:** 30 min

---

### 5. backend/src/middleware/validation.js (CREATE NEW)

**Purpose:** Centralized input validation

**New file content:**
```javascript
import { z } from 'zod';

// ═══════════════════════════════════════════════════════════
// VALIDATION SCHEMAS
// ═══════════════════════════════════════════════════════════

export const authSchemas = {
  login: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(6, 'Password too short')
  }),
  
  companySignup: z.object({
    companyName: z.string().min(3, 'Company name too short').max(100),
    companyEmail: z.string().email('Invalid company email'),
    phoneNumber: z.string().min(10, 'Invalid phone number'),
    adminName: z.string().min(2, 'Name too short'),
    adminEmail: z.string().email('Invalid admin email'),
    adminPassword: z.string().min(6, 'Password must be at least 6 characters')
  }),
  
  resetPassword: z.object({
    token: z.string().min(1, 'Token required'),
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6)
  }).refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  })
};

export const propertySchemas = {
  create: z.object({
    title: z.string().min(3, 'Title too short').max(200),
    type: z.enum(['House', 'Apartment', 'Land', 'Commercial', 'Villa', 'Townhouse', 'Office']),
    price: z.string().regex(/^\d+$/, 'Price must be a number'),
    location: z.string().min(3, 'Location too short'),
    bedrooms: z.number().min(0, 'Bedrooms cannot be negative'),
    bathrooms: z.number().min(0, 'Bathrooms cannot be negative'),
    sqft: z.string().regex(/^\d+$/, 'SQFT must be a number'),
    description: z.string().min(10, 'Description too short'),
    phone: z.string().min(10, 'Invalid phone number'),
    area: z.string().optional(),
    features: z.array(z.string()).optional(),
    images: z.array(z.string()).optional()
  }),
  
  update: z.object({
    title: z.string().optional(),
    type: z.enum(['House', 'Apartment', 'Land', 'Commercial', 'Villa', 'Townhouse', 'Office']).optional(),
    price: z.string().optional(),
    location: z.string().optional(),
    status: z.enum(['Available', 'Sold', 'Pending', 'Rented', 'Under Maintenance']).optional()
  })
};

export const bookingSchemas = {
  create: z.object({
    propertyId: z.string().min(1, 'Property ID required'),
    date: z.string().datetime('Invalid date format'),
    timeSlot: z.enum(['morning', 'afternoon', 'evening'])
  })
};

export const taskSchemas = {
  create: z.object({
    title: z.string().min(3, 'Title too short').max(200),
    description: z.string().optional(),
    assignedTo: z.string().min(1, 'Employee ID required'),
    dueDate: z.string().datetime().optional(),
    relatedLeadId: z.string().optional()
  }),
  
  updateStatus: z.object({
    status: z.enum(['pending', 'completed'])
  })
};

export const dealSchemas = {
  create: z.object({
    dealName: z.string().min(3, 'Deal name too short'),
    dealValue: z.number().min(0, 'Deal value cannot be negative'),
    propertyId: z.string().optional(),
    contactId: z.string().min(1, 'Contact ID required'),
    assignedTo: z.string().min(1, 'Employee ID required'),
    source: z.enum([
      'Website', 'Phone', 'Email', 'Walk-in', 'Referral', 'Other'
    ]).optional(),
    priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).optional()
  }),
  
  updateStage: z.object({
    dealStage: z.enum([
      'New', 'Contacted', 'Site Visit Scheduled', 'Negotiation', 'Closed'
    ])
  })
};

export const contactSchemas = {
  create: z.object({
    firstName: z.string().min(2, 'First name too short'),
    lastName: z.string().min(2, 'Last name too short'),
    email: z.string().email('Invalid email'),
    phone: z.string().min(10, 'Invalid phone'),
    contactType: z.enum(['Buyer', 'Seller', 'Investor', 'Tenant', 'Agent', 'Other']).optional(),
    source: z.enum([
      'Website', 'Phone', 'Email', 'Walk-in', 'Referral', 'Social Media', 'Advertisement', 'Other'
    ]).optional()
  })
};

export const siteVisitSchemas = {
  create: z.object({
    visitTitle: z.string().min(3, 'Title too short'),
    visitDate: z.string().datetime('Invalid date'),
    visitTime: z.string().regex(/^\d{2}:\d{2}$/, 'Time format: HH:MM'),
    duration: z.number().min(15, 'Minimum 15 minute visit'),
    propertyId: z.string().min(1, 'Property ID required'),
    dealId: z.string().optional(),
    contactId: z.string().optional(),
    assignedEmployee: z.string().min(1, 'Employee ID required'),
    preVisitNotes: z.string().optional()
  }),
  
  complete: z.object({
    feedback: z.object({
      clientInterest: z.enum(['Interested', 'Not Interested', 'Need Time']),
      clientFeedback: z.string().optional(),
      propertyCondition: z.string().optional(),
      notes: z.string().optional(),
      nextSteps: z.string().optional()
    })
  })
};

export const commissionSchemas = {
  create: z.object({
    dealId: z.string().min(1, 'Deal ID required'),
    employeeId: z.string().min(1, 'Employee ID required'),
    dealValue: z.number().min(0),
    commissionPercentage: z.number().min(0).max(100),
    baseCommission: z.number().optional(),
    bonusCommission: z.number().optional()
  }),
  
  approve: z.object({
    status: z.enum(['Approved', 'On Hold', 'Disputed']),
    approvalNotes: z.string().optional()
  }),
  
  markPaid: z.object({
    paymentMethod: z.enum(['Bank Transfer', 'Check', 'Cash', 'PayPal', 'Other']),
    paymentReference: z.string().min(3),
    bankDetails: z.object({
      accountHolder: z.string(),
      accountNumber: z.string(),
      bankName: z.string(),
      ifscCode: z.string().optional()
    }).optional()
  })
};

// ═══════════════════════════════════════════════════════════
// VALIDATION MIDDLEWARE FACTORY
// ═══════════════════════════════════════════════════════════

/**
 * Create validation middleware for request body
 * @param {z.ZodSchema} schema - Zod validation schema
 * @returns {Function} Express middleware
 */
export const validateRequest = (schema) => {
  return (req, res, next) => {
    try {
      const result = schema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({
          message: 'Validation failed',
          errors: result.error.flatten().fieldErrors
        });
      }
      
      req.validated = result.data;
      next();
    } catch (error) {
      res.status(400).json({
        message: 'Validation error',
        error: error.message
      });
    }
  };
};

/**
 * Create validation middleware for query params
 */
export const validateQuery = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return res.status(400).json({
        message: 'Invalid query parameters',
        errors: result.error.flatten().fieldErrors
      });
    }
    req.query = result.data;
    next();
  };
};

/**
 * Create validation middleware for URL params
 */
export const validateParams = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return res.status(400).json({
        message: 'Invalid URL parameters',
        errors: result.error.flatten().fieldErrors
      });
    }
    req.params = result.data;
    next();
  };
};

export default {
  authSchemas,
  propertySchemas,
  bookingSchemas,
  taskSchemas,
  dealSchemas,
  contactSchemas,
  siteVisitSchemas,
  commissionSchemas,
  validateRequest,
  validateQuery,
  validateParams
};
```

**Install dependency:**
```bash
npm install zod
```

**Effort:** 1 hour

---

## PHASE 2: APPLY VALIDATION TO ROUTES

### Update backend/src/routes/authRoutes.js

**Current code (line 1-10):**
```javascript
import express from 'express';
import { loginAdmin, signupCompany } from '../controllers/authController.js';

const router = express.Router();

router.post('/login', loginAdmin);
router.post('/company/signup', signupCompany);
```

**Change to:**
```javascript
import express from 'express';
import { loginAdmin, signupCompany } from '../controllers/authController.js';
import { validateRequest } from '../middleware/validation.js';
import { authSchemas } from '../middleware/validation.js';

const router = express.Router();

router.post('/login', validateRequest(authSchemas.login), loginAdmin);
router.post('/company/signup', validateRequest(authSchemas.companySignup), signupCompany);
```

**Effort:** 15 min per route file (13 files total = 3-4 hours for all)

---

## PHASE 3: ADD SOFTDELETES MODEL

### backend/src/models/ActivityLog.js (CREATE NEW)

```javascript
import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  },
  action: {
    type: String,
    enum: ['create', 'update', 'delete', 'view', 'login', 'export'],
    required: true
  },
  resourceType: {
    type: String,
    enum: ['Property', 'Booking', 'Deal', 'Contact', 'SiteVisit', 'Task', 'Commission', 'User'],
    required: true
  },
  resourceId: mongoose.Schema.Types.ObjectId,
  resourceName: String, // e.g., "Luxury Villa", "John Doe"
  changes: {
    before: {},
    after: {}
  },
  ipAddress: String,
  userAgent: String,
  status: {
    type: String,
    enum: ['success', 'failed'],
    default: 'success'
  },
  errorMessage: String,
  timestamps: {
    createdAt: { type: Date, default: Date.now, index: true }
  }
}, { timestamps: false });

// Indexes for fast queries
activityLogSchema.index({ companyId: 1, createdAt: -1 });
activityLogSchema.index({ userId: 1, createdAt: -1 });
activityLogSchema.index({ resourceType: 1, resourceId: 1 });
activityLogSchema.index({ action: 1, createdAt: -1 });

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
export default ActivityLog;
```

**Effort:** 30 min

---

## SUMMARY OF PHASE 1 CHANGES

| File | Change | Time | Difficulty |
|------|--------|------|-----------|
| User.js | Remove unique index, add compound index | 15 min | Easy |
| Admin.js | Remove unique index, add compound index | 15 min | Easy |
| server.js | Add helmet, rate limiting, CORS | 30 min | Easy |
| .env | Create file with all secrets | 30 min | Easy |
| validation.js | Create validation middleware | 1 hour | Medium |
| ActivityLog.js | Create audit logging model | 30 min | Easy |
| All route files | Add validateRequest middleware | 3-4 hours | Medium |

**Total Phase 1 Time:** 6-7 hours

---

## NEXT STEPS

After Phase 1 completes:

1. **Test** all endpoints with validation
2. **Verify** rate limiting works
3. **Test** multi-company isolation with new email constraint
4. **Then proceed** to Phase 2 (Multi-tenant hardening)

---

## TESTING COMMANDS

**Test email validation:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "invalid-email", "password": "pass"}'

# Expected: 400 with "Invalid email format" error
```

**Test rate limiting:**
```bash
# Run 6 times quickly
for i in {1..6}; do
  curl -X POST http://localhost:5000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email": "admin@test.com", "password": "pass"}'
done

# 6th request should get 429 Too Many Requests
```

---

That completes the technical guide for all critical security fixes.
