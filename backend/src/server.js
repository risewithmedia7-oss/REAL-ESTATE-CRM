import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import sanitizeInput from './middleware/sanitize.js';
import auditLoggingMiddleware from './middleware/auditLogging.js';
import globalErrorHandler from './middleware/errorHandler.js';
import { requestLogger, Logger } from './utils/logger.js';
import { errorHandler } from './middleware/auth.js';
import authRoutes from './routes/authRoutes.js';
import verificationRoutes from './routes/verificationRoutes.js';
import passwordResetRoutes from './routes/passwordResetRoutes.js';
import userRoutes from './routes/userRoutes.js';
import propertyRoutes from './routes/propertyRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import automationRoutes from './routes/automationRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import importExportRoutes from './routes/importExportRoutes.js';
import dealRoutes from './routes/dealRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import siteVisitRoutes from './routes/siteVisitRoutes.js';
import commissionRoutes from './routes/commissionRoutes.js';
import auditRoutes from './routes/auditRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import superAdminRoutes from './routes/superAdminRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import Admin from './models/Admin.js';
import User from './models/User.js';
import Company from './models/Company.js';
import Deal from './models/Deal.js';
import Contact from './models/Contact.js';
import SiteVisit from './models/SiteVisit.js';
import Commission from './models/Commission.js';
import Property from './models/Property.js';
import { getAdminCredentials, getSampleEmployees } from './config/credentials.js';
import { setupSocketIO } from './config/socketIO.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const isDevelopment = process.env.NODE_ENV !== 'production';
const skipRateLimit = isDevelopment || process.env.SKIP_RATE_LIMIT === 'true';

// ════════════════════════════════════════════════════════════
// SECURITY MIDDLEWARE (MUST BE FIRST)
// ════════════════════════════════════════════════════════════

// Set security HTTP headers
// Set security HTTP headers with custom CSP for Cloudinary and WebSockets
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      imgSrc: ["'self'", "data:", "blob:", "https://res.cloudinary.com", "https://images.unsplash.com"],
      connectSrc: ["'self'", "https://res.cloudinary.com", "wss://*.onrender.com", "ws://localhost:*"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
}));

// CORS configuration
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || [
    'http://localhost:8080',
    'http://localhost:5173',
    'http://localhost:3000',
  ],
  credentials: true,
  optionsSuccessStatus: 200,
}));

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // IP-level guard; account-level lockout still applies
  message: 'Too many login attempts. Please try again in 15 minutes.',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Do not penalize valid logins
  skip: () => skipRateLimit,
});

const apiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 100, // 100 requests per hour
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => skipRateLimit,
});

// Body parsing with limits
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request logging (must come early)
app.use(requestLogger);

// Input sanitization (prevents XSS, injection)
app.use(sanitizeInput);

// Audit logging (tracks all actions for compliance)
app.use(auditLoggingMiddleware);

// ════════════════════════════════════════════════════════════
// DATABASE CONNECTION
// ════════════════════════════════════════════════════════════

let mongoConnected = false;

mongoose
  .connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    retryWrites: true,
    maxPoolSize: 10,
    minPoolSize: 2,
  })
  .then(() => {
    console.log('✅ MongoDB connected');
    mongoConnected = true;
    initializeAdmin();
  })
  .catch(err => console.log('❌ MongoDB connection error:', err));

// Initialize default admin (first time only)
const initializeAdmin = async () => {
  if (!mongoConnected) {
    console.log('⏳ Waiting for MongoDB connection...');
    setTimeout(initializeAdmin, 1000);
    return;
  }
  
  try {
    const adminCreds = getAdminCredentials();
    const adminExists = await Admin.findOne({ email: adminCreds.email });
    
    // Find or create default company
    let company = await Company.findOne({ name: 'Estate Luxe Glow' });
    if (!company) {
      try {
        company = new Company({
          name: 'Estate Luxe Glow',
          email: 'info@estateluxeglow.com', // Use a different email for company
          phone: '+1-800-LUXE-GLOW',
          address: '123 Real Estate Avenue, Suite 100',
          isActive: true,
        });
        await company.save();
        console.log('✅ Default company created');
      } catch (err) {
        // Company might already exist, try to find it again
        if (err.code === 11000) {
          company = await Company.findOne({ name: 'Estate Luxe Glow' });
          if (!company) {
            console.log('⚠️  Could not create company', err.message);
            throw err;
          }
        } else {
          throw err;
        }
      }
    }
    
    if (!adminExists) {
      const admin = new Admin({
        email: adminCreds.email,
        password: adminCreds.password,
        name: adminCreds.name,
        role: adminCreds.role,
        companyId: company._id, // Assign company to admin
      });
      await admin.save();
      console.log('✅ Default admin created');
      console.log(`   📧 Email: ${adminCreds.email}`);
      console.log(`   🔒 Password: ${adminCreds.password}`);
      console.log(`   🏢 Company: ${company.name}`);
    } else {
      console.log('✅ Admin account already exists');
      // Ensure admin has a company assigned
      if (!adminExists.companyId) {
        adminExists.companyId = company._id;
        await adminExists.save();
        console.log('✅ Company assigned to existing admin');
      }
    }
  } catch (error) {
    console.log('❌ Error initializing admin:', error.message);
  }
}

// Routes
app.use('/api/auth', authLimiter, authRoutes); // Apply rate limiting to auth
app.use('/api/verification', authLimiter, verificationRoutes); // Email verification routes
app.use('/api/password', authLimiter, passwordResetRoutes); // Password reset routes
app.use('/api/users', apiLimiter, userRoutes);
app.use('/api/properties', apiLimiter, propertyRoutes);
app.use('/api/bookings', apiLimiter, bookingRoutes);
app.use('/api/employees', apiLimiter, employeeRoutes);
app.use('/api/tasks', apiLimiter, taskRoutes);
app.use('/api/automation', apiLimiter, automationRoutes);
app.use('/api/analytics', apiLimiter, analyticsRoutes);
app.use('/api/data', apiLimiter, importExportRoutes);
app.use('/api/superadmin', apiLimiter, superAdminRoutes);
app.use('/api/payments', apiLimiter, paymentRoutes);

// ════════════════════════════════════════════════════════════
// CRM ROUTES (Multi-Tenant)
// ════════════════════════════════════════════════════════════
app.use('/api/leads', apiLimiter, leadRoutes);
app.use('/api/deals', apiLimiter, dealRoutes);
app.use('/api/contacts', apiLimiter, contactRoutes);
app.use('/api/visits', apiLimiter, siteVisitRoutes);
app.use('/api/commissions', apiLimiter, commissionRoutes);
app.use('/api/notifications', apiLimiter, notificationRoutes);

// Audit & Compliance Routes
// ════════════════════════════════════════════════════════════
app.use('/api/audit', apiLimiter, auditRoutes);  // Audit log viewer

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, status: '✅ API is running', timestamp: new Date().toISOString() });
});

// Serve static files from frontend/dist in production
if (process.env.NODE_ENV === 'production') {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const buildPath = path.join(__dirname, '../../frontend/dist');
  
  app.use(express.static(buildPath));
  
  // For any other request, send the index.html (client-side routing)
  app.get('*', (req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
  });
}

// Device Helper: Reinitialize admin (development only)
app.post('/api/dev/reset-admin', async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ message: 'Not available in production' });
  }
  
  try {
    const adminCreds = getAdminCredentials();
    
    // Find or create default company
    let company = await Company.findOne({ name: 'Estate Luxe Glow' });
    if (!company) {
      try {
        company = new Company({
          name: 'Estate Luxe Glow',
          email: 'info@estateluxeglow.com',
          phone: '+1-800-LUXE-GLOW',
          address: '123 Real Estate Avenue, Suite 100',
          isActive: true,
        });
        await company.save();
      } catch (err) {
        if (err.code === 11000) {
          company = await Company.findOne({ name: 'Estate Luxe Glow' });
        } else {
          throw err;
        }
      }
    }
    
    // Delete existing admin
    await Admin.deleteOne({ email: adminCreds.email });
    
    // Create new admin with company assigned
    const admin = new Admin({
      email: adminCreds.email,
      password: adminCreds.password,
      name: adminCreds.name,
      role: adminCreds.role,
      companyId: company._id, // Assign company to admin
    });
    await admin.save();
    
    res.json({
      message: '✅ Admin reset successfully',
      credentials: {
        email: adminCreds.email,
        password: adminCreds.password,
      },
      company: {
        id: company._id.toString(),
        name: company.name,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Device Helper: Create 5 sample employees
app.post('/api/dev/seed-employees', async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ message: 'Not available in production' });
  }
  
  try {
    const sampleEmployees = getSampleEmployees();

    // Delete existing employees if they exist
    await User.deleteMany({ 
      role: 'employee',
      email: { $in: sampleEmployees.map(e => e.email) }
    });

    // Create new employees
    const createdEmployees = await User.insertMany(sampleEmployees);

    res.json({
      message: `✅ Created ${createdEmployees.length} employees successfully`,
      employees: createdEmployees.map(emp => ({
        id: emp._id,
        name: emp.name,
        email: emp.email,
        phone: emp.phone,
        password: emp.password,
        role: emp.role,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Error handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path,
    timestamp: new Date().toISOString(),
  });
});

// Global error handler (must be last)
app.use(globalErrorHandler);

// ════════════════════════════════════════════════════════════
// SOCKET.IO SETUP
// ════════════════════════════════════════════════════════════

// Create HTTP server with Socket.io
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || [
      'http://localhost:8080',
      'http://localhost:5173',
      'http://localhost:3000',
    ],
    credentials: true,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
  pingInterval: 25000,
  pingTimeout: 60000,
});

// Initialize Socket.io handlers
setupSocketIO(io);

// Make io available globally
global.io = io;

// ════════════════════════════════════════════════════════════
// SERVER STARTUP
// ════════════════════════════════════════════════════════════

httpServer.listen(PORT, () => {
  const message = `
  ╔════════════════════════════════════════╗
  ║   🚀 Estate Luxe Glow Backend Server    ║
  ╚════════════════════════════════════════╝`;
  
  console.log(message);
  Logger.success('Server is running', {
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
    database: process.env.MONGODB_URI?.includes('localhost') ? 'Local' : 'Atlas Cloud',
    baseURL: `http://localhost:${PORT}`,
    healthCheck: `GET /api/health`,
    websocket: `ws://localhost:${PORT}`,
  });
});
