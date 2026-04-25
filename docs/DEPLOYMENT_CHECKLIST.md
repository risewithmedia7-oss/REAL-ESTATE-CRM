# ✅ DEPLOYMENT CHECKLIST - PRODUCTION READINESS

**Complete step-by-step guide to deploy Estate Luxe Glow (or your project) to production.**

---

## 📋 TABLE OF CONTENTS

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Backend Deployment](#backend-deployment)
3. [Frontend Deployment](#frontend-deployment)
4. [Database Setup](#database-setup)
5. [Security Hardening](#security-hardening)
6. [Monitoring & Logging](#monitoring--logging)
7. [Performance Tuning](#performance-tuning)
8. [Testing Before Go-Live](#testing-before-go-live)
9. [Post-Deployment](#post-deployment)

---

## 🔍 PRE-DEPLOYMENT CHECKLIST

### Code Quality

- [ ] **TypeScript Compilation**
  ```bash
  npm run build
  # Expected: 0 errors, 0 warnings
  ```

- [ ] **Linting**
  ```bash
  npm run lint
  # No ESLint errors
  ```

- [ ] **All Tests Passing**
  ```bash
  npm run test
  # 100% pass rate
  ```

- [ ] **No Debug Code**
  - [ ] Remove `console.log()` statements
  - [ ] Remove `debugger;` statements
  - [ ] Remove commented-out code
  - [ ] Remove `.only` from tests

- [ ] **TypeScript Strict Mode**
  ```json
  // tsconfig.json
  {
    "compilerOptions": {
      "strict": true,
      "noAny": true,
      "noImplicitAny": true
    }
  }
  ```

### Dependencies

- [ ] **Update Dependencies**
  ```bash
  npm update
  npm audit fix  # Fix security vulnerabilities
  ```

- [ ] **Remove Dev Dependencies from Production**
  ```bash
  npm install --production
  # Verify bundle size is smaller
  ```

- [ ] **Lock File Committed**
  ```bash
  git add package-lock.json  # or yarn.lock
  ```

### Documentation

- [ ] **README Updated**
  - [ ] Setup instructions clear
  - [ ] Environment variables documented
  - [ ] Build instructions specified

- [ ] **API Documentation**
  - [ ] All endpoints documented
  - [ ] Request/response examples provided
  - [ ] Error codes explained

- [ ] **Architecture Diagram**
  - [ ] Frontend → Backend flow clear
  - [ ] Database relationships documented
  - [ ] Third-party service integrations shown

---

## 🚀 BACKEND DEPLOYMENT

### Step 1: Environment Variables

```bash
# backend/.env.production
NODE_ENV=production
PORT=5000

# MongoDB (production cluster)
MONGODB_URI=mongodb+srv://prod_user:secure_password@prod-cluster.mongodb.net/estate_luxe_glow?retryWrites=true&w=majority

# JWT Secret (long, random, secure)
JWT_SECRET=your_very_long_random_secret_key_with_special_characters_!@#$%^&*()_+

# Frontend URL
FRONTEND_URL=https://www.estateluxeglow.com

# Cloudinary Credentials
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=noreply@estateluxeglow.com
EMAIL_PASSWORD=your_app_password

# Allowed Origins (CORS)
ALLOWED_ORIGINS=https://www.estateluxeglow.com,https://estateluxeglow.com

# Stripe (if payments needed)
STRIPE_SECRET_KEY=sk_live_...

# Logging
LOG_LEVEL=info
// Do not log sensitive data
```

### Step 2: Backend Build & Deploy

#### Option A: Deploy to Heroku

```bash
# Install Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Create app
heroku create estate-luxe-glow-api

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=mongodb+srv://...
heroku config:set JWT_SECRET=...
# ... set all env vars

# Deploy
git push heroku main

# View logs
heroku logs --tail

# Test
curl https://estate-luxe-glow-api.herokuapp.com/api/auth/health
```

#### Option B: Deploy to AWS EC2

```bash
# 1. Create EC2 instance
# - Ubuntu 20.04 LTS
# - t2.medium (2GB RAM minimum)
# - Security group: Open ports 22 (SSH), 80, 443

# 2. SSH into instance
ssh -i key.pem ubuntu@ec2-xxx.compute-1.amazonaws.com

# 3. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 4. Install Git
sudo apt-get install git

# 5. Clone repository
git clone https://github.com/yourname/estate-luxe-glow.git
cd estate-luxe-glow

# 6. Install dependencies
npm ci  # Using package-lock.json for reproducible builds

# 7. Create .env.production
nano backend/.env.production
# Paste environment variables

# 8. Build and start with PM2
npm install -g pm2

pm2 start backend/server.js --name "estate-api" --env production

# 9. Setup auto-restart
pm2 startup
pm2 save

# 10. Setup automatic logs
pm2 logs
```

#### Option C: Deploy to Docker

```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

# Accept build args
ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY backend ./backend

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start server
CMD ["node", "backend/server.js"]
```

```bash
# Build and push Docker image
docker build -t estateluxeglow/api:1.0.0 .
docker push estateluxeglow/api:1.0.0

# Deploy with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

### Step 3: Verify Backend

```bash
# Health check
curl https://api.estateluxeglow.com/health

# Expected response:
# {"status": "OK", "timestamp": "2026-04-11T..."}

# Test auth endpoint
curl -X POST https://api.estateluxeglow.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"test"}'
```

---

## 🎨 FRONTEND DEPLOYMENT

### Step 1: Build Optimization

```bash
# Frontend build
npm run build

# Expected output:
# ✓ vite v5.4.19
# ✓ 2506 modules
# ✓ Built in 6.45s
# ✓ dist/index.html (5.2 kB)
# ✓ dist/assets/main-xxx.js (450 kB)
# ✓ dist/assets/main-xxx.css (85 kB)
```

### Step 2: Environment Variables

```bash
# .env.production
VITE_API_URL=https://api.estateluxeglow.com/api
VITE_APP_NAME=Estate Luxe Glow
VITE_ENV=production

# Optional: Analytics
VITE_GA_ID=UA-XXXXXXXXX-X
VITE_SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
```

### Step 3: Deploy to CDN

#### Option A: Deploy to Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set production domain
vercel env add VITE_API_URL https://api.estateluxeglow.com/api
vercel --prod

# Auto-deploy on Git push (setup GitHub integration)
```

#### Option B: Deploy to Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy

# Setup production
netlify deploy --prod

# Or connect GitHub and auto-deploy on push
```

#### Option C: Deploy to AWS S3 + CloudFront

```bash
# Build
npm run build

# Create S3 bucket
aws s3 mb s3://estateluxeglow-prod

# Upload build files
aws s3 sync dist/ s3://estateluxeglow-prod/ --delete

# Set cache headers
aws s3 sync dist/ s3://estateluxeglow-prod/ \
  --cache-control "max-age=31536000,public" \
  --exclude "*.html" --exclude "*.json"

aws s3 sync dist/ s3://estateluxeglow-prod/ \
  --cache-control "no-cache" \
  --include "*.html" --include "*.json"

# Create CloudFront distribution
# - Origin: S3 bucket
# - Compress: Enabled
# - HTTPS: Required
# - HTTP/2: Enabled

# Set production domain to CloudFront distribution
```

#### Option D: Deploy to Docker + nginx

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
EXPOSE 443

CMD ["nginx", "-g", "daemon off;"]
```

```nginx
# frontend/nginx.conf
events {
  worker_connections 1024;
}

http {
  include /etc/nginx/mime.types;
  default_type application/octet-stream;

  gzip on;
  gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
  gzip_proxied any;
  gzip_vary on;
  gzip_min_length 10240;

  server {
    listen 80;
    listen [::]:80;
    server_name _;

    # Security headers
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';" always;

    root /usr/share/nginx/html;
    index index.html;

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
      expires 1y;
      add_header Cache-Control "public, immutable";
    }

    # Route all requests to index.html (SPA)
    location / {
      try_files $uri $uri/ /index.html;
      expires -1;
      add_header Cache-Control "no-cache, no-store, must-revalidate";
    }

    # API proxy (optional)
    location /api {
      proxy_pass https://api.estateluxeglow.com;
      proxy_http_version 1.1;
      proxy_set_header Connection "";
    }
  }

  # HTTPS (requires SSL certificate)
  server {
    listen 443 ssl http2;
    server_name estateluxeglow.com www.estateluxeglow.com;

    ssl_certificate /etc/letsencrypt/live/estateluxeglow.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/estateluxeglow.com/privkey.pem;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # ... same location blocks as above
  }

  # Redirect HTTP to HTTPS
  server {
    listen 80;
    server_name estateluxeglow.com www.estateluxeglow.com;
    return 301 https://$server_name$request_uri;
  }
}
```

```bash
# Build Docker image
docker build -t estateluxeglow/web:1.0.0 .

# Run container
docker run -d \
  --name estate-web \
  -p 80:80 \
  -p 443:443 \
  -v /etc/letsencrypt:/etc/letsencrypt \
  estateluxeglow/web:1.0.0
```

---

## 💾 DATABASE SETUP

### MongoDB Atlas Setup

```bash
# 1. Create cluster on Atlas
# - M10 cluster (2GB RAM minimum)
# - 3-replica set for HA
# - Automated backups: Daily

# 2. Create database user
# - Username: prod_user
# - Password: Strong random password (32+ chars)
# - Roles: readWriteAnyDatabase

# 3. Whitelist IP addresses
# - Your server IP
# - CI/CD pipeline IP
# - MongoDB Compass IP (for debugging)

# 4. Configure backups
# - Automated daily backups
# - 30-day retention
# - Test restore procedures

# 5. Enable encryption
# - Encryption at rest: Enabled
# - Encryption in transit: TLS 1.2+

# 6. Create indexes
# - Create all recommended indexes (from DATABASE_SCHEMA_SETUP.md)
# - Monitor index usage
# - Remove unused indexes

# 7. Connection string format
mongodb+srv://prod_user:password@cluster0.mongodb.net/estate_luxe_glow?retryWrites=true&w=majority

# 8. Test connection
mongosh "$MONGODB_URI"
# If connected successfully, you should see: test>
```

### Database Initialization

```javascript
// backend/scripts/init-db.js
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.production' });

const initializeDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create collections and indexes
    const Company = require('../models/Company');
    const Admin = require('../models/Admin');
    const User = require('../models/User');
    const Property = require('../models/Property');
    // ... import all models

    // Create indexes
    await Company.collection.createIndexes();
    await Admin.collection.createIndexes();
    await User.collection.createIndexes();
    await Property.collection.createIndexes();
    // ... create indexes for all models

    console.log('Indexes created successfully');

    // Optional: Create initial admin user
    const adminExists = await Admin.findOne({ email: 'admin@estateluxeglow.com' });
    if (!adminExists) {
      const admin = new Admin({
        email: 'admin@estateluxeglow.com',
        password: 'SecureInitialPassword123!',
        name: 'System Admin',
        role: 'superadmin'
      });
      await admin.save();
      console.log('Initial admin user created');
    }

    process.exit(0);
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
};

initializeDatabase();
```

```bash
# Run initialization
NODE_ENV=production node backend/scripts/init-db.js
```

---

## 🔒 SECURITY HARDENING

### Backend Security

```javascript
// backend/server.js
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('mongo-sanitize');

const app = express();

// Trust proxy (for rate limiting with reverse proxy)
app.set('trust proxy', 1);

// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'https:']
    }
  },
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  }
}));

// CORS
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(','),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests from this IP',
  standardHeaders: true
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true
});

app.use('/api/', limiter);
app.use('/api/auth', authLimiter);

// Input sanitization
app.use(express.json({ limit: '10mb' }));
app.use(mongoSanitize()); // Prevent NoSQL injection

// Remove powered-by header
app.disable('x-powered-by');

// HTTPS redirect (if behind proxy)
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(`https://${req.header('host')}${req.url}`);
    } else {
      next();
    }
  });
}
```

### SSL/TLS Certificate

```bash
# Using Let's Encrypt with Certbot
sudo apt-get install certbot python3-certbot-nginx

# Generate certificate
sudo certbot certonly --standalone -d estateluxeglow.com -d www.estateluxeglow.com

# Auto-renewal
sudo certbot renew --dry-run

# Setup automatic renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

### Environment Variables Security

```bash
# Never commit .env.production to Git
echo ".env.production" >> .gitignore

# Use key management service for sensitive data
# AWS Secrets Manager
# Azure Key Vault
# HashiCorp Vault

# Rotate secrets regularly
# - JWT_SECRET every 90 days
# - Database passwords every 90 days
# - API keys every 60 days
# - Cloudinary keys every 90 days
```

### Database Security

```javascript
// Enable authentication
// Already configured with MongoDB Atlas

// Enable replication for automatic backups
// Already configured with MongoDB Atlas 3-replica set

// Enable encryption at rest
// Already enabled on MongoDB Atlas

// Use role-based access
// Create separate DB user for each environment:
// - production_user (limited permissions)
// - staging_user
// - development_user

// Monitor access
// MongoDB Atlas provides audit logs
// Review monthly for suspicious activity
```

---

## 📊 MONITORING & LOGGING

### Backend Logging

```javascript
// backend/config/logger.js
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 10
    }),
    new winston.transports.File({
      filename: 'logs/combined.log',
      maxsize: 5242880,
      maxFiles: 10
    })
  ]
});

// Also log to console in production
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

module.exports = logger;
```

### Error Tracking with Sentry

```javascript
// backend/config/sentry.js
const Sentry = require("@sentry/node");

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
  integrations: [
    new Sentry.Integrations.Http({ tracing: true }),
    new Sentry.Integrations.OnUncaughtException(),
    new Sentry.Integrations.OnUnhandledRejection()
  ]
});

module.exports = Sentry;
```

### Performance Monitoring

```bash
# Install New Relic
npm install newrelic

# backend/newrelic.js
exports.config = {
  app_name: ['Estate Luxe Glow API'],
  license_key: process.env.NEW_RELIC_LICENSE_KEY,
  logging: {
    level: 'info'
  }
};

# In backend/server.js (MUST be first require)
require('newrelic');
```

### Frontend Monitoring

```javascript
// src/lib/sentry.ts
import * as Sentry from "@sentry/react";
import { BrowserTracing } from "@sentry/tracing";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  integrations: [
    new BrowserTracing(),
    new Sentry.Replay({
      maskAllText: true,
      blockAllMedia: true
    })
  ],
  tracesSampleRate: 1.0,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  environment: import.meta.env.VITE_ENV
});

export const withSentry = Sentry.withProfiler;
```

### Uptime Monitoring

```bash
# Use services like:
# - UptimeRobot (free tier available)
# - Pingdom
# - New Relic Synthetics
# - Datadog

# Health check endpoint should respond with:
{
  "status": "OK",
  "timestamp": "2026-04-11T10:30:00Z",
  "uptime": 86400,
  "database": "connected",
  "version": "1.0.0"
}
```

---

## ⚡ PERFORMANCE TUNING

### Database Performance

```javascript
// Optimize connection pooling
const conn = await mongoose.connect(process.env.MONGODB_URI, {
  maxPoolSize: 10,
  minPoolSize: 5,
  serverSelectionTimeoutMS: 5000
});

// Use lean() for read-only queries
const properties = await Property
  .find({ companyId })
  .lean() // Don't return Mongoose documents

// Use select() to limit fields
const properties = await Property
  .find({ companyId })
  .select('title price location') // Only these fields

// Implement caching
const redis = require('redis');
const client = redis.createClient({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  password: process.env.REDIS_PASSWORD
});

// Cache frequently accessed data
const getCachedProperties = async (companyId) => {
  const cacheKey = `properties:${companyId}`;
  
  // Check cache
  const cached = await client.get(cacheKey);
  if (cached) return JSON.parse(cached);
  
  // Query database
  const properties = await Property.find({ companyId });
  
  // Store in cache (expire after 1 hour)
  await client.setex(cacheKey, 3600, JSON.stringify(properties));
  
  return properties;
};
```

### Frontend Performance

```bash
# Build bundle analysis
npm add -D rollup-plugin-visualizer

# Run analysis
npm run build -- --analyze

# Aim for:
# - Main bundle < 200KB (gzipped)
# - CSS < 50KB (gzipped)
# - Total < 1MB (uncompressed)
```

### CDN Configuration

```nginx
# nginx.conf - Cache headers
location ~* \.(js|css|png|jpg|jpeg|gif|svg|woff|woff2|ttf|eot)$ {
  expires 1y;
  add_header Cache-Control "public, max-age=31536000, immutable";
}

location / {
  expires -1;
  add_header Cache-Control "no-cache, no-store, must-revalidate";
}
```

---

## 🧪 TESTING BEFORE GO-LIVE

### Pre-Production Testing

```bash
# 1. Functionality Testing
npm test
# Expected: All tests passing

# 2. Performance Testing
npm run test:performance
# Check response times:
# - API endpoints: < 200ms
# - Page load: < 3s
# - BundleSize: < 1MB

# 3. Security Testing
npm run test:security
# Run OWASP security tests
# Check for:
# - XSS vulnerabilities
# - SQL/NoSQL injection
# - CSRF protection
# - Rate limiting

# 4. Load Testing
npm run test:load
# Simulate 100+ concurrent users
# Expected response times under 500ms

# 5. Smoke Testing (Post-deployment)
curl https://api.estateluxeglow.com/health
curl https://www.estateluxeglow.com
# Verify basic functionality
```

### Integration Testing with Production Data

```bash
# 1. Create staging environment with prod-like data
# - Copy anonymized production database
# - Use production-like configuration

# 2. Perform end-to-end tests
# - User login flow
# - Property CRUD
# - Booking creation
# - Admin operations
# - Real-time notifications

# 3. Verify all integrations
# - Cloudinary image uploads
# - Email sending
# - Socket.io real-time updates
# - Payment processing
# - Analytics

# 4. Performance under load
# Simulate production traffic patterns
```

---

## 📈 POST-DEPLOYMENT

### Post-Deployment Checklist

- [ ] **Verify Deployment**
  ```bash
  curl https://api.estateluxeglow.com/health
  curl https://www.estateluxeglow.com
  # Both should respond with 200 OK
  ```

- [ ] **Monitor Logs**
  ```bash
  # Check for errors
  heroku logs --tail  # Heroku
  pm2 logs  # PM2
  docker logs -f estate-api  # Docker
  ```

- [ ] **Test All Features**
  - [ ] User login works
  - [ ] Property listing loads
  - [ ] Bookings can be created
  - [ ] Emails are sent
  - [ ] Real-time notifications work
  - [ ] Image uploads to Cloudinary
  - [ ] Admin panel functions

- [ ] **Check Performance**
  ```bash
  # Measure response times
  curl -w "@curl-format.txt" -o /dev/null -s https://api.estateluxeglow.com/properties
  
  # Check load times
  # Use Google PageSpeed Insights
  # Use WebpageTest
  ```

- [ ] **Verify Security**
  - [ ] HTTPS enforced
  - [ ] Security headers present
  - [ ] CORS configured correctly
  - [ ] Rate limiting active
  - [ ] Authentication working

- [ ] **Database Backups**
  ```bash
  # Verify automated backups running
  # MongoDB Atlas Dashboard → Backup
  # Scheduled: Daily
  # Retention: 30 days
  ```

### Database Backup & Recovery

```javascript
// backend/scripts/backup.js
const mongoose = require('mongoose');
const { exec } = require('child_process');
const fs = require('fs');

const backup = async () => {
  const timestamp = new Date().toISOString();
  const filename = `backup-${timestamp}.json`;
  
  try {
    // Backup MongoDB
    await exec(`mongodump --uri "${process.env.MONGODB_URI}" --out ./backups/${timestamp}`);
    
    console.log(`Backup completed: ${filename}`);
    
    // Upload to S3 for redundancy
    const AWS = require('aws-sdk');
    const s3 = new AWS.S3();
    
    const fileContent = fs.readFileSync(`./backups/${filename}`);
    
    await s3.upload({
      Bucket: 'estateluxeglow-backups',
      Key: filename,
      Body: fileContent
    }).promise();
    
    console.log(`Backup uploaded to S3: ${filename}`);
  } catch (error) {
    console.error('Backup failed:', error);
  }
};

// Schedule daily at 2 AM
const schedule = require('node-schedule');
schedule.scheduleJob('0 2 * * *', backup);
```

### Continuous Deployment Setup

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - run: npm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v2
      
      # Deploy backend
      - run: |
          heroku login
          heroku git:remote --app estate-luxe-glow-api
          git push heroku main
      
      # Deploy frontend
      - run: |
          npm run build
          vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
      
      # Run smoke tests
      - run: npm run test:smoke
      
      # Notify team
      - uses: 8398a7/action-slack@v3
        with:
          status: ${{ job.status }}
          text: 'Deployment to production completed'
          webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

### Documentation Updates

- [ ] **Update README**
  - [ ] Production URL
  - [ ] Support contacts
  - [ ] Incident procedures

- [ ] **Create Runbook**
  - [ ] How to scale
  - [ ] How to rollback
  - [ ] How to debug
  - [ ] Emergency contacts

- [ ] **Team Training**
  - [ ] How to access production
  - [ ] How to monitor metrics
  - [ ] How to handle incidents
  - [ ] How to respond to alerts

---

## 🎯 DEPLOYMENT SUMMARY

```
┌─────────────────────────────────────────────────────────────┐
│               PRODUCTION DEPLOYMENT FLOW                     │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Developer   →  Git Push  →  CI/CD Pipeline  →  Tests      │
│                                    ↓                         │
│                           Build & Deploy                     │
│                            ↓           ↓                     │
│                      Backend (API)  Frontend (Web)           │
│                      (Heroku/AWS)   (Vercel/CDN)            │
│                            ↓           ↓                     │
│                       MongoDB         CDN Cache              │
│                      (Atlas)          (Global)               │
│                            ↓           ↓                     │
│                      Smoke Tests    Performance Check        │
│                            ↓           ↓                     │
│                      ✅ Production Ready                     │
│                                                               │
│  Monitoring: Sentry + New Relic + CloudWatch                │
│  Logs: Winston + CloudWatch + Sentry                        │
│  Backups: Automated daily, replicated to S3                 │
│  CI/CD: GitHub Actions, auto-deploy on merge               │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 📞 SUPPORT & INCIDENTS

### Incident Response Plan

```
1. Alert triggered → Sentry/New Relic
2. On-call engineer notified
3. Severity assessment
4. Communication to team (Slack)
5. Root cause analysis
6. Fix implemented
7. Deploy to production
8. Verification
9. Post-mortem scheduled
10. Document lessons learned
```

### Rollback Procedure

```bash
# If deployment causes critical issues:

# Heroku rollback
heroku releases
heroku rollback

# Docker rollback
docker ps
docker restart estate-api  # Or deploy previous image

# Git rollback
git revert <commit>
git push

# Verify
curl https://api.estateluxeglow.com/health
```

---

**You're now ready for production! Good luck! 🚀**
