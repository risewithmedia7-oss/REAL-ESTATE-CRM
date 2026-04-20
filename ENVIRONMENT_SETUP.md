# Environment Variables Setup Guide

## Overview
This document explains all environment variables needed for Estate Luxe Glow to run properly.

---

## Frontend Environment Variables (`.env` in project root)

### Required Variables

```env
# API Connection
VITE_API_URL=http://localhost:5000/api

# App Information
VITE_APP_NAME=Estate Luxe Glow
VITE_ENV=development
```

### Optional Variables

```env
# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_DEBUG_MODE=false
VITE_LOG_LEVEL=info
```

### Setup Steps

1. Create `.env` file in project root (if not exists)
2. Copy the `VITE_API_URL` from backend configuration
3. Set `VITE_ENV=development` for local testing, `production` for deployment
4. Run `npm run dev` to test

---

## Backend Environment Variables (`backend/.env`)

### Critical Variables (Must Configure)

```env
# 1. DATABASE CONNECTION
MONGODB_URI=mongodb+srv://risewithmedia7_db_user:01SfqANz1LxW7rbA@cluster0.tpaf4bd.mongodb.net/?appName=Cluster0

# 2. AUTHENTICATION
JWT_SECRET=your_super_secret_jwt_key_make_it_long_and_random_32chars_min

# 3. SERVER
PORT=5000
NODE_ENV=development

# 4. CORS & SECURITY
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,http://localhost:8080
```

### Admin Credentials (First-Time Setup Only)

```env
# Default admin account for initial login
ADMIN_EMAIL=admin@estateluxeglow.com
ADMIN_PASSWORD=admin_password_123

# Default password for newly created employees
EMPLOYEE_DEFAULT_PASSWORD=Employee@123
```

### Optional But Recommended

```env
# Email Configuration (for password reset, notifications)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
EMAIL_FROM=noreply@estateluxeglow.com

# File Upload Configuration
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=pdf,jpg,jpeg,png,doc,docx

# Logging
LOG_LEVEL=info
ENABLE_AUDIT_LOGS=true
```

---

## Setup Instructions

### Quick Start (Development)

1. **Frontend Setup:**
   ```bash
   # Create .env in project root
   cp .env.example .env
   # Update VITE_API_URL if backend is on different port
   ```

2. **Backend Setup:**
   ```bash
   # Create backend/.env
   cd backend
   cp .env.example .env
   # Update credentials with your MongoDB URI
   ```

3. **Start Services:**
   ```bash
   # Terminal 1: Backend
   cd backend
   npm run dev

   # Terminal 2: Frontend
   npm run dev
   ```

### Production Deployment

1. **Frontend (.env for production):**
   ```env
   VITE_API_URL=https://api.yourdomain.com/api
   VITE_APP_NAME=Estate Luxe Glow
   VITE_ENV=production
   ```

2. **Backend (backend/.env for production):**
   ```env
   MONGODB_URI=mongodb+srv://prod_user:prod_password@prod_cluster.mongodb.net/estate-luxe-glow
   JWT_SECRET=use-a-cryptographically-secure-random-string-min-32-chars
   NODE_ENV=production
   PORT=5000
   ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
   ```

3. **Deploy to Vercel/Netlify/AWS:**
   - Set environment variables in platform settings
   - Redeploy application
   - Test API connection before going live

---

## Troubleshooting

### "Cannot connect to API"
- Check `VITE_API_URL` points to running backend
- Verify backend is running: `npm run dev` in `/backend`
- Check CORS is enabled in backend for your frontend URL
- Look in browser console for specific error messages

### "Authentication failed"
- Verify `JWT_SECRET` is set in backend/.env
- Check default admin credentials in backend/.env
- Clear browser localStorage and try logging in again
- Check backend logs: `tail -f backend/logs/app.log`

### "Database connection failed"
- Verify `MONGODB_URI` is correct in backend/.env
- Check MongoDB Atlas firewall allows your IP
- Verify connection string has proper username/password encoding
- Test connection: `mongo "$MONGODB_URI"`

### "Port already in use"
- Backend default: 5000
- Frontend default: 5173
- Change port: Update `PORT` in backend/.env or `vite.config.ts`

---

## Environment Variable Security

### DO NOT commit to Git:
- ❌ Real `.env` files
- ❌ API keys or secrets
- ❌ Database credentials
- ❌ Admin passwords

### Instead:
- ✅ Use `.env.example` as template
- ✅ Add `.env` to `.gitignore`
- ✅ Use platform secret managers (Vercel, AWS Secrets)
- ✅ Rotate secrets regularly

---

## Variable Reference Table

| Variable | Frontend | Backend | Required | Example |
|----------|----------|---------|----------|---------|
| MONGODB_URI | ✗ | ✓ | Yes After Setup | `mongodb+srv://user:pass@cluster.net/db` |
| JWT_SECRET | ✗ | ✓ | Yes | Min 32 random chars |
| API_URL | ✓ | ✗ | Yes | `http://localhost:5000/api` |
| PORT | ✗ | ✓ | No (Default: 5000) | `5000` |
| NODE_ENV | ✗ | ✓ | No (Default: development) | `development` |
| ADMIN_EMAIL | ✗ | ✓ | No (Setup Only) | `admin@domain.com` |
| EMAIL_SERVICE | ✗ | ✓ | No (Optional) | `gmail` |

---

## Testing Environment Setup

To verify all variables are correctly set:

1. **Frontend Test:**
   ```bash
   echo "API URL: $VITE_API_URL"
   npm run build  # Should complete without errors
   ```

2. **Backend Test:**
   ```bash
   cd backend
   npm run test   # Should run successfully if DB connected
   npm start      # Should start without connection errors
   ```

3. **E2E Test:**
   ```bash
   # With both services running:
   npm run test:e2e
   ```

---

**Last Updated:** April 6, 2026  
**Maintained By:** Development Team  
**Contact:** dev@estateluxeglow.com
