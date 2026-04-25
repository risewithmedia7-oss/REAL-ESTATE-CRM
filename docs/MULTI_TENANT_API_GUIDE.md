# Multi-Tenant SaaS CRM API Guide

## Overview
This Real Estate CRM has been converted into a **Multi-Tenant SaaS platform**. Each company (tenant) has completely isolated data. The system ensures data isolation at every level.

---

## Core Concepts

### Tenant (Company)
- A company that uses the platform
- Each company has its own admin(s), employees, properties, bookings, and tasks
- Data is completely isolated per company
- Identified by `companyId`

### JWT Token Structure
Auth tokens now include `companyId`:
```json
{
  "id": "user_id",
  "email": "user@example.com",
  "role": "admin|superadmin|client|employee",
  "type": "admin|user",
  "companyId": "company_id_or_null"  // NEW: Added for multi-tenancy
}
```

### Data Isolation
- Every data-modifying API call automatically assigns `companyId` from JWT
- Every data-reading API call filters by `companyId` from JWT
- Cross-company access returns **403 Forbidden**

---

## Authentication Endpoints

### 1. Company Signup (Multi-Tenant)
**Create a new company and admin account in one step**

```http
POST /api/auth/company/signup
Content-Type: application/json

{
  "companyName": "Acme Real Estate",
  "companyEmail": "company@acme.com",
  "phoneNumber": "+1234567890",
  "adminName": "John Doe",
  "adminEmail": "john@acme.com",
  "adminPassword": "SecurePassword123"
}
```

**Response (201):**
```json
{
  "message": "Company and admin created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "company": {
    "id": "636e8f9c1a2b3c4d5e6f7g8h",
    "name": "Acme Real Estate",
    "email": "company@acme.com",
    "plan": "free"
  },
  "admin": {
    "id": "636e8f9c1a2b3c4d5e6f7g9i",
    "name": "John Doe",
    "email": "john@acme.com",
    "role": "admin"
  }
}
```

### 2. Admin Login
**Login as company admin or superadmin**

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@acme.com",
  "password": "SecurePassword123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "id": "636e8f9c1a2b3c4d5e6f7g9i",
    "name": "John Doe",
    "email": "john@acme.com",
    "role": "admin",
    "companyId": "636e8f9c1a2b3c4d5e6f7g8h"
  }
}
```

### 3. User Signup
**Register as a client**

```http
POST /api/users/register
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+1987654321",
  "password": "ClientPassword123",
  "confirmPassword": "ClientPassword123",
  "companyId": "636e8f9c1a2b3c4d5e6f7g8h"  // Optional: for company-specific clients
}
```

### 4. User Login
**Login as client**

```http
POST /api/users/login
Content-Type: application/json

{
  "email": "jane@example.com",
  "password": "ClientPassword123"
}
```

---

## Properties Endpoints

### 1. Get All Properties (Multi-Tenant)
**Returns only properties from user's company**

```http
GET /api/properties
Authorization: Bearer {token}
```

**Query Parameters:**
- `location` (string) - Filter by location (case-insensitive)
- `type` (string) - "House", "Land", "Apartment", "Commercial"
- `bedrooms` (number) - Filter by bedroom count
- `minPrice` (number) - Minimum price filter
- `maxPrice` (number) - Maximum price filter
- `sort` (string) - "priceAsc", "priceDesc", "oldest", "newest"

**Response (200):**
```json
[
  {
    "_id": "636e8f9c1a2b3c4d5e6f7g8h",
    "title": "Luxury Beach House",
    "type": "House",
    "price": "$850,000",
    "location": "Miami, FL",
    "bedrooms": 4,
    "bathrooms": 3,
    "sqft": "4500",
    "description": "Beautiful beachfront property",
    "status": "Available",
    "companyId": "636e8f9c1a2b3c4d5e6f7g8h",
    "createdAt": "2024-01-15T10:30:00Z"
  }
]
```

### 2. Create Property (Multi-Tenant)
**Auto-assigns companyId from JWT**

```http
POST /api/properties
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Modern City Apartment",
  "type": "Apartment",
  "price": "$450,000",
  "location": "New York, NY",
  "bedrooms": 2,
  "bathrooms": 2,
  "sqft": "1200",
  "description": "Contemporary apartment in downtown",
  "features": ["Gym", "Rooftop", "Parking"],
  "phone": "+1234567890",
  "area": "Downtown"
}
```

**Response (201):**
```json
{
  "_id": "636e8f9c1a2b3c4d5e6f7g9i",
  "title": "Modern City Apartment",
  "companyId": "636e8f9c1a2b3c4d5e6f7g8h",
  ...
}
```

### 3. Get Property by ID (Multi-Tenant)
**Verifies property belongs to user's company**

```http
GET /api/properties/{propertyId}
Authorization: Bearer {token}
```

### 4. Update Property (Multi-Tenant)
**Verifies access + prevents companyId change**

```http
PUT /api/properties/{propertyId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "price": "$500,000",
  "status": "Pending"
}
```

### 5. Delete Property (Multi-Tenant)
**Verifies ownership before deletion**

```http
DELETE /api/properties/{propertyId}
Authorization: Bearer {token}
```

---

## Bookings (Leads) Endpoints

### 1. Create Booking (Multi-Tenant)
**Auto-assigns companyId from JWT**

```http
POST /api/bookings
Authorization: Bearer {token}
Content-Type: application/json

{
  "propertyId": "636e8f9c1a2b3c4d5e6f7g9i",
  "date": "2024-02-15",
  "timeSlot": "10:00 AM - 11:00 AM"
}
```

**Note:** Property must belong to user's company, or 403 error is returned.

### 2. Get All Bookings (Multi-Tenant)
**Returns only bookings from user's company**

```http
GET /api/bookings
Authorization: Bearer {token}
```

**Response:**
```json
[
  {
    "_id": "636e8f9c1a2b3c4d5e6f7g9j",
    "propertyId": { "_id": "...", "title": "..." },
    "propertyTitle": "Luxury Beach House",
    "userName": "Jane Smith",
    "userEmail": "jane@example.com",
    "status": "Pending",
    "date": "2024-02-15T10:00:00Z",
    "score": 75,
    "priority": "Warm",
    "assignedTo": "636e8f9c1a2b3c4d5e6f7g9k",
    "companyId": "636e8f9c1a2b3c4d5e6f7g8h",
    "createdAt": "2024-01-20T14:30:00Z"
  }
]
```

### 3. Get Booking by ID (Multi-Tenant)
**Verifies booking belongs to user's company**

```http
GET /api/bookings/{bookingId}
Authorization: Bearer {token}
```

### 4. Update Booking Status (Multi-Tenant)
**Verifies access + role-based permissions**

```http
PATCH /api/bookings/{bookingId}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "Confirmed",
  "notes": "Customer confirmed appointment"
}
```

**Note:** Statuses: "Pending", "Confirmed", "Completed", "Cancelled"

### 5. Assign Booking to Employee (Multi-Tenant)
**Verifies both booking and employee belong to company**

```http
POST /api/bookings/{bookingId}/assign
Authorization: Bearer {token}
Content-Type: application/json

{
  "employeeId": "636e8f9c1a2b3c4d5e6f7g9k"
}
```

### 6. Get Bookings for Current Employee (Multi-Tenant)
**Returns only assigned bookings from company**

```http
GET /api/bookings/assigned/me
Authorization: Bearer {token}
```

### 7. Set Follow-Up Date (Multi-Tenant)
**Verifies access before updating**

```http
POST /api/bookings/{bookingId}/follow-up
Authorization: Bearer {token}
Content-Type: application/json

{
  "nextFollowUpDate": "2024-02-22"
}
```

### 8. Bulk Update Bookings (Multi-Tenant)
**Verifies all bookings belong to company**

```http
PATCH /api/bookings/bulk-update
Authorization: Bearer {token}
Content-Type: application/json

{
  "bookingIds": ["id1", "id2", "id3"],
  "status": "Confirmed",
  "priority": "Hot"
}
```

---

## Tasks Endpoints

### 1. Create Task (Multi-Tenant)
**Auto-assigns companyId from JWT**

```http
POST /api/tasks
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Follow up with client",
  "description": "Call Jane Smith regarding Beach House",
  "assignedTo": "636e8f9c1a2b3c4d5e6f7g9k",
  "relatedLeadId": "636e8f9c1a2b3c4d5e6f7g9j",
  "dueDate": "2024-02-20"
}
```

**Note:** Employee must belong to same company, or 403 error is returned.

### 2. Get All Tasks (Multi-Tenant)
**Returns only tasks from user's company**

```http
GET /api/tasks
Authorization: Bearer {token}
```

### 3. Get Employee Tasks (Multi-Tenant)
**Returns only tasks assigned to current employee**

```http
GET /api/tasks/my-tasks
Authorization: Bearer {token}
```

### 4. Get Task by ID (Multi-Tenant)
**Verifies access + role-based permissions**

```http
GET /api/tasks/{taskId}
Authorization: Bearer {token}
```

### 5. Update Task Status (Multi-Tenant)
**Verifies access before updating**

```http
PATCH /api/tasks/{taskId}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "completed"
}
```

**Note:** Statuses: "pending", "completed"

### 6. Update Task (Multi-Tenant)
**Verifies access + validates assigned employee belongs to company**

```http
PUT /api/tasks/{taskId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Follow up call",
  "assignedTo": "636e8f9c1a2b3c4d5e6f7g9k",
  "dueDate": "2024-02-25",
  "status": "pending"
}
```

### 7. Delete Task (Multi-Tenant)
**Verifies ownership before deletion**

```http
DELETE /api/tasks/{taskId}
Authorization: Bearer {token}
```

---

## Employees Endpoints

### 1. Create Employee (Multi-Tenant)
**Auto-assigns companyId from JWT**

```http
POST /api/employees
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Mike Johnson",
  "email": "mike@acme.com",
  "phone": "+1555555555",
  "password": "EmployeePass123"
}
```

**Response (201):**
```json
{
  "employee": {
    "id": "636e8f9c1a2b3c4d5e6f7g9k",
    "name": "Mike Johnson",
    "email": "mike@acme.com",
    "phone": "+1555555555",
    "role": "employee",
    "isActive": true,
    "companyId": "636e8f9c1a2b3c4d5e6f7g8h"
  }
}
```

### 2. Get All Employees (Multi-Tenant)
**Returns only employees from user's company**

```http
GET /api/employees
Authorization: Bearer {token}
```

**Response:**
```json
[
  {
    "_id": "636e8f9c1a2b3c4d5e6f7g9k",
    "name": "Mike Johnson",
    "email": "mike@acme.com",
    "phone": "+1555555555",
    "role": "employee",
    "isActive": true,
    "companyId": "636e8f9c1a2b3c4d5e6f7g8h"
  }
]
```

### 3. Get Employee Profile (Multi-Tenant)
**Current employee viewing own profile**

```http
GET /api/employees/profile
Authorization: Bearer {token}
```

### 4. Update Employee Status (Multi-Tenant)
**Verifies ownership before updating**

```http
PUT /api/employees/{employeeId}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "isActive": false
}
```

### 5. Get Employee Dashboard Stats (Multi-Tenant)
**Returns only stats from company's bookings/tasks**

```http
GET /api/employees/dashboard/stats
Authorization: Bearer {token}
```

**Response:**
```json
{
  "totalLeads": 42,
  "contactedLeads": 28,
  "closedLeads": 15,
  "pendingTasks": 5
}
```

---

## Authorization Headers

**All endpoints (except /auth/login and /auth/company/signup) require:**

```
Authorization: Bearer {jwt_token}
```

---

## Error Responses

### 401 Unauthorized
```json
{
  "message": "No token provided"
}
```

### 403 Forbidden (Company Access Denied)
```json
{
  "message": "Access denied: Resource does not belong to your company"
}
```

### 404 Not Found
```json
{
  "message": "Resource not found"
}
```

### 400 Bad Request
```json
{
  "message": "Missing required fields"
}
```

---

## Data Model Relationships

```
Company (Tenant)
  ├── Admins (User with role: "admin")
  ├── Employees (User with role: "employee")
  ├── Properties
  ├── Bookings (Leads)
  │   ├── Assigned to Employee
  │   └── Related to Property
  └── Tasks
      ├── Assigned to Employee
      └── Related to Booking
```

---

## Multi-Tenancy Isolation Examples

### Example 1: Company A Admin Creates Property
```
Admin from Company A posts:
  POST /api/properties
  Authorization: Bearer {Company_A_token}
  Body: { title: "Villa A", ... }

Result:
  - Property created with companyId = Company_A_id
  - Property automatically filtered in Company A queries only
  - Company B users get 403 Forbidden if accessing this property
```

### Example 2: Cross-Company Access Prevention
```
Admin from Company A tries to access Company B's property:
  GET /api/properties/636e8f9c1a2b3c4d5e6f7g9i  (Company B property)
  Authorization: Bearer {Company_A_token}

Result:
  403 Forbidden
  Message: "Access denied: Property does not belong to your company"
```

### Example 3: Automatic Booking Assignment
```
Employee from Company A creates booking:
  POST /api/bookings
  Authorization: Bearer {Employee_Company_A_token}
  Body: { propertyId: "...", date: "...", timeSlot: "..." }

Result:
  - Booking created with companyId = Company_A_id
  - Only visible to Company A users
  - Company B cannot see this booking
```

---

## Performance Optimizations

### Indexes Added for Multi-Tenancy
All models have compound indexes on `companyId`:
- User: `{companyId: 1, email: 1}`, `{companyId: 1, role: 1}`
- Property: `{companyId: 1, status: 1}`, `{companyId: 1, type: 1}`
- Booking: `{companyId: 1, status: 1}`, `{companyId: 1, assignedTo: 1}`
- Task: `{companyId: 1, assignedTo: 1}`, `{companyId: 1, status: 1}`

These indexes ensure fast queries even with millions of records across multiple companies.

---

## Migration Guide

### For Existing Single-Tenant Data
1. Create a Company record manually in MongoDB
2. Update all existing User/Property/Booking/Task records to include that `companyId`
3. Update Admin record to include `companyId`
4. New logins will automatically use the companyId

```javascript
// Example migration script
const company = await Company.create({
  name: "Default Company",
  email: "default@company.com",
  plan: "enterprise"
});

await User.updateMany({}, { companyId: company._id });
await Property.updateMany({}, { companyId: company._id });
await Booking.updateMany({}, { companyId: company._id });
await Task.updateMany({}, { companyId: company._id });
await Admin.updateMany({}, { companyId: company._id }); // For non-superadmins only
```

---

## Summary of Multi-Tenancy Features

✅ **Complete Data Isolation** - Each company sees only its own data  
✅ **Automatic Company Assignment** - companyId auto-populated from JWT  
✅ **Access Control Verification** - 403 Forbidden for cross-company access  
✅ **Company-Scoped Queries** - All queries filtered by companyId  
✅ **Performance Indexes** - Compound indexes on companyId for fast queries  
✅ **Backward Compatible** - Existing code still works without changes  
✅ **Role-Based + Tenant** - Combined RBAC with tenant isolation  
✅ **JWT Enhancement** - companyId included in token for quick access  

---

## Support & Questions

For multi-tenancy implementation questions, refer to:
- Auth Middleware: `backend/src/middleware/auth.js`
- Company Model: `backend/src/models/Company.js`
- Updated Controllers: `backend/src/controllers/*Controller.js`
