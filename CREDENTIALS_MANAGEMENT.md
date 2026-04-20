# 🔐 Credentials Management Guide

## Overview

All application credentials (admin and employee passwords) are now centrally managed through a dedicated configuration file. This approach improves security, maintainability, and makes it easy to manage credentials across the entire application.

## File Structure

```
backend/
├── src/
│   └── config/
│       └── credentials.js        ← Centralized credentials (NEW)
├── .env                          ← Environment variables with passwords
├── .env.example                  ← Example .env template
└── server.js                     ← Updated to use credentials.js
```

---

## 📋 Credentials Configuration

### Admin Credentials

**File:** `backend/src/config/credentials.js`

```javascript
export const ADMIN_CREDENTIALS = {
  email: process.env.ADMIN_EMAIL || 'admin@estateluxeglow.com',
  password: process.env.ADMIN_PASSWORD || 'admin_password_123',
  name: 'Default Admin',
  role: 'superadmin',
};
```

**Environment Variables:** (in `.env`)
```
ADMIN_EMAIL=admin@estateluxeglow.com
ADMIN_PASSWORD=admin_password_123
```

### Employee Credentials

**Default Password:** (in `.env`)
```
EMPLOYEE_DEFAULT_PASSWORD=Employee@123
```

**Sample Employees:**
- John Smith (john.smith@estateluxeglow.com)
- Sarah Johnson (sarah.johnson@estateluxeglow.com)
- Michael Davis (michael.davis@estateluxeglow.com)
- Emily Wilson (emily.wilson@estateluxeglow.com)
- Robert Brown (robert.brown@estateluxeglow.com)

All sample employees initially use the `EMPLOYEE_DEFAULT_PASSWORD`.

---

## 🔑 Using Credentials in Code

### Import Credentials

```javascript
import { 
  getAdminCredentials, 
  getSampleEmployees,
  getEmployeeDefaultPassword 
} from './config/credentials.js';
```

### Get Admin Credentials

```javascript
const adminCreds = getAdminCredentials();
console.log(adminCreds.email);    // 'admin@estateluxeglow.com'
console.log(adminCreds.password); // 'admin_password_123'
console.log(adminCreds.name);     // 'Default Admin'
console.log(adminCreds.role);     // 'superadmin'
```

### Get Sample Employees

```javascript
const employees = getSampleEmployees();

employees.forEach(emp => {
  console.log(emp.name);     // Employee name
  console.log(emp.email);    // Employee email
  console.log(emp.password); // Employee password
  console.log(emp.role);     // 'employee'
});
```

### Get Default Employee Password

```javascript
const defaultPassword = getEmployeeDefaultPassword();
console.log(defaultPassword); // 'Employee@123'
```

---

## ⚙️ Configuration

### Current Setup

| Item | Value | Location |
|------|-------|----------|
| Admin Email | admin@estateluxeglow.com | `.env`, `credentials.js` |
| Admin Password | admin_password_123 | `.env` |
| Employee Default Password | Employee@123 | `.env` |
| Sample Employees | 5 employees | `credentials.js` |

### Changing Credentials

#### Option 1: Change via Environment Variables (Recommended)

Edit `.env` file:

```bash
# Change admin email
ADMIN_EMAIL=newadmin@company.com

# Change admin password
ADMIN_PASSWORD=NewSecurePassword123!

# Change employee default password
EMPLOYEE_DEFAULT_PASSWORD=NewEmployeePassword456!
```

Then restart the server:
```bash
npm run dev
```

#### Option 2: Change via Credentials File

Edit `backend/src/config/credentials.js`:

```javascript
export const ADMIN_CREDENTIALS = {
  email: 'newadmin@company.com',           // Change this
  password: 'NewSecurePassword123!',       // Change this
  name: 'Default Admin',
  role: 'superadmin',
};

export const EMPLOYEE_CREDENTIALS = {
  defaultPassword: 'NewEmployeePassword456!', // Change this
  role: 'employee',
};
```

#### Option 3: Reset Admin via API (Development Only)

In development, you can reset admin credentials via the API:

```bash
curl -X POST http://localhost:5000/api/dev/reset-admin
```

Response:
```json
{
  "message": "✅ Admin reset successfully",
  "credentials": {
    "email": "admin@estateluxeglow.com",
    "password": "admin_password_123"
  }
}
```

---

## 🌍 Multi-Environment Setup

### Development Environment

**`.env` (Development)**
```
MONGODB_URI=mongodb://localhost:27017/estate-luxe-glow
ADMIN_EMAIL=admin@estateluxeglow.com
ADMIN_PASSWORD=admin_password_123
EMPLOYEE_DEFAULT_PASSWORD=Employee@123
```

### Staging Environment

**`.env` (Staging)**
```
MONGODB_URI=mongodb+srv://user:pass@staging-cluster.mongodb.net
ADMIN_EMAIL=admin@staging.company.com
ADMIN_PASSWORD=SecurePassword2024!
EMPLOYEE_DEFAULT_PASSWORD=StagePassword456!
```

### Production Environment

**`.env` (Production)** - Use a secrets manager!
```
MONGODB_URI=mongodb+srv://user:pass@production-cluster.mongodb.net
ADMIN_EMAIL=admin@production.company.com
ADMIN_PASSWORD=<USE AWS SECRETS MANAGER OR SIMILAR>
EMPLOYEE_DEFAULT_PASSWORD=<USE AWS SECRETS MANAGER OR SIMILAR>
```

---

## 🔒 Security Best Practices

### ✅ DO

- ✅ Store passwords in environment variables (`.env`)
- ✅ Use strong, complex passwords in production (minimum 12 characters)
- ✅ Use different passwords for each environment
- ✅ Rotate admin passwords regularly
- ✅ Use a secrets manager in production (AWS Secrets Manager, HashiCorp Vault, etc.)
- ✅ Never commit `.env` files to version control
- ✅ Add `.env` to `.gitignore`
- ✅ Require password change on first login
- ✅ Use multi-factor authentication (when implemented)
- ✅ Audit password changes

### ❌ DON'T

- ❌ Commit passwords to version control
- ❌ Use weak passwords (like 'password123')
- ❌ Share passwords via email or chat
- ❌ Use the same password across environments
- ❌ Log passwords to console in production
- ❌ Store hardcoded passwords in code
- ❌ Allow default passwords to persist
- ❌ Use easily guessable passwords

---

## 📚 API Endpoints for Development

### Reset Admin (Development Only)

```bash
POST /api/dev/reset-admin
```

**Response:**
```json
{
  "message": "✅ Admin reset successfully",
  "credentials": {
    "email": "admin@estateluxeglow.com",
    "password": "admin_password_123"
  }
}
```

**Note:** This endpoint only works in `NODE_ENV=development`

### Create Sample Employees (Development Only)

```bash
POST /api/dev/seed-employees
```

**Response:**
```json
{
  "message": "✅ Created 5 employees successfully",
  "employees": [
    {
      "id": "636e8f9c1a2b3c4d5e6f7g8h",
      "name": "John Smith",
      "email": "john.smith@estateluxeglow.com",
      "phone": "+1-555-0101",
      "password": "Employee@123",
      "role": "employee"
    },
    ...
  ]
}
```

**Note:** This endpoint only works in `NODE_ENV=development`

---

## 🔄 Workflow Examples

### Example 1: Initialize Application with Default Credentials

```javascript
import { getAdminCredentials } from './config/credentials.js';

// On server startup...
const adminCreds = getAdminCredentials();

// Create admin account
const admin = await Admin.create({
  email: adminCreds.email,
  password: adminCreds.password,
  name: adminCreds.name,
  role: adminCreds.role,
});
```

### Example 2: Update Employee Password

```javascript
import { getEmployeeDefaultPassword } from './config/credentials.js';

// Seed sample employees
const defaultPassword = getEmployeeDefaultPassword();
const employee = await User.create({
  name: 'John Doe',
  email: 'john@company.com',
  password: defaultPassword,
  role: 'employee',
});

// Later: employee should change password
// (This should be enforced on first login)
```

### Example 3: Change Company Admin Password

```javascript
import { getAdminCredentials } from './config/credentials.js';

// Company signup endpoint
export const signupCompany = async (req, res) => {
  const adminCreds = getAdminCredentials();
  
  // Create company admin
  const admin = new Admin({
    email: req.body.adminEmail,
    password: req.body.adminPassword,  // Use provided password, not default
    name: req.body.adminName,
    companyId: company._id,
    role: 'admin',
  });
  
  await admin.save();
};
```

---

## 🛡️ Production Deployment

### Step 1: Create Production `.env`

```bash
# Use a secrets manager instead of .env in production
# Example with AWS Secrets Manager
```

### Step 2: Load Credentials from Secrets Manager

```javascript
import AWS from 'aws-sdk';

const secretsManager = new AWS.SecretsManager();

export const loadCredentials = async () => {
  const secret = await secretsManager.getSecretValue({
    SecretId: 'estate-luxe-glow/credentials'
  }).promise();
  
  return JSON.parse(secret.SecretString);
};
```

### Step 3: Use in Application

```javascript
const creds = await loadCredentials();

const admin = new Admin({
  email: creds.adminEmail,
  password: creds.adminPassword,
  ...
});
```

---

## 🧪 Testing Credentials

### Test Admin Login

```bash
curl -X POST http://localhost:5000/api/auth/login-admin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@estateluxeglow.com",
    "password": "admin_password_123"
  }'
```

### Test Employee Login

```bash
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.smith@estateluxeglow.com",
    "password": "Employee@123"
  }'
```

### Test Company Signup (Multi-Tenant)

```bash
curl -X POST http://localhost:5000/api/auth/company/signup \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Acme Real Estate",
    "companyEmail": "info@acme.com",
    "phoneNumber": "+1234567890",
    "adminName": "John Doe",
    "adminEmail": "john@acme.com",
    "adminPassword": "CustomPassword123!"
  }'
```

---

## 📝 Checklist for Each Environment

### ✅ Development
- [ ] `.env` file created with development credentials
- [ ] `credentials.js` file exists
- [ ] API endpoints tested (/api/dev/reset-admin, /api/dev/seed-employees)
- [ ] Admin login works
- [ ] Employee login works

### ✅ Staging
- [ ] `.env.staging` created with staging credentials
- [ ] Credentials different from development
- [ ] API endpoints available
- [ ] Admin can login with staging credentials
- [ ] Employees can login with staging credentials
- [ ] All features tested

### ✅ Production
- [ ] Credentials in secrets manager (not `.env`)
- [ ] Strong passwords (12+ characters)
- [ ] Development API endpoints disabled (/api/dev/*)
- [ ] Admin can login with production credentials
- [ ] Password change on first login enforced
- [ ] Audit logging enabled
- [ ] Multi-factor authentication recommended

---

## 🆘 Troubleshooting

### Problem: Admin login fails

**Solution 1:** Check `.env` file has correct credentials
```bash
# Check .env values
cat .env | grep ADMIN_
```

**Solution 2:** Reset admin via API
```bash
curl -X POST http://localhost:5000/api/dev/reset-admin
```

**Solution 3:** Clear database and restart
```bash
# Delete admin record from MongoDB
# Restart server to recreate default admin
npm run dev
```

### Problem: Employee default password incorrect

**Solution:** Check EMPLOYEE_DEFAULT_PASSWORD in `.env`
```bash
# Update password
EMPLOYEE_DEFAULT_PASSWORD=NewPassword123!

# Restart server
npm run dev

# Re-seed employees
curl -X POST http://localhost:5000/api/dev/seed-employees
```

### Problem: getAdminCredentials() returns undefined

**Solution:** Ensure credentials.js is properly imported
```javascript
// Correct import
import { getAdminCredentials } from './config/credentials.js';

// Not
import creds from './config/credentials.js';
```

---

## 📖 Related Files

- [Multi-Tenant API Guide](MULTI_TENANT_API_GUIDE.md)
- [Implementation Summary](IMPLEMENTATION_SUMMARY.md)
- [Environment Setup](SETUP_GUIDE.md)

---

## 🔗 References

- [Node.js dotenv](https://www.npmjs.com/package/dotenv)
- [AWS Secrets Manager](https://aws.amazon.com/secrets-manager/)
- [HashiCorp Vault](https://www.vaultproject.io/)
- [OWASP Password Guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

---

**Last Updated:** April 2026  
**Version:** 1.0  
**Status:** Production Ready ✅
