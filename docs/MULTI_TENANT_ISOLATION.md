# Multi-Tenant Data Isolation - Complete Implementation Guide

## 🔐 Overview

Your system has **complete multi-tenant data isolation** across all three areas:
- **Properties** - Sathish only sees/manages his properties
- **Employees** - Sathish only sees/manages his employees  
- **Tasks** - Sathish only creates tasks for his employees

Each company's data is completely isolated and cannot be accessed by other companies.

---

## 📋 Architecture Overview

### How Multi-Tenancy Works:

```
1. Company Admin (Sathish) Registers
   ↓
   POST /api/auth/company/signup
   ↓
   ✅ Company created
   ✅ Admin created with companyId
   ✅ JWT token issued with companyId in payload
   
2. Sathish logs in with JWT token containing:
   {
     id: "admin_id",
     email: "admin.sathish@realty.com",
     role: "admin",
     type: "admin",
     companyId: "sathish_company_id"  ← KEY!
   }
   
3. All API calls include this token
   ↓
   authenticate middleware extracts companyId from token
   ↓
   req.companyId = "sathish_company_id"
   ↓
   All queries automatically filtered by this companyId
```

---

## 🏢 Model Multi-Tenancy Setup

### 1. Property Model

**Fields:**
```javascript
{
  title: String,
  type: String,
  price: String,
  location: String,
  companyId: ObjectId,  // ← Multi-tenant key
  // ... other fields
}
```

**Indexes:**
```javascript
- (companyId, status)
- (companyId, type)
- (companyId, location)
- (companyId, createdAt)
```

**Data Isolation:** ✅
- ✅ GET all properties: Filtered by `req.companyId`
- ✅ GET property by id: Verified with `checkCompanyAccess()`
- ✅ CREATE property: Auto-assigned `companyId` from token
- ✅ UPDATE property: Verified with `checkCompanyAccess()`
- ✅ DELETE property: Verified with `checkCompanyAccess()`

---

### 2. Employee/User Model

**Fields:**
```javascript
{
  name: String,
  email: String,
  role: 'employee' | 'user' | 'admin',
  companyId: ObjectId,  // ← Multi-tenant key
  isActive: Boolean,
  // ... other fields
}
```

**Indexes:**
```javascript
- (companyId, email)      // Unique per company
- (companyId, role)
- (companyId, isActive)
```

**Data Isolation:** ✅
- ✅ GET all employees: Filtered by `query.companyId = req.companyId`
- ✅ CREATE employee: Auto-assigned `companyId` from token
- ✅ UPDATE employee: Verified with `checkCompanyAccess()`
- ✅ DELETE employee: Verified with `checkCompanyAccess()`

---

### 3. Task Model

**Fields:**
```javascript
{
  title: String,
  description: String,
  assignedTo: ObjectId,  // Employee ID
  createdBy: ObjectId,   // Admin ID
  companyId: ObjectId,   // ← Multi-tenant key
  status: 'pending' | 'completed',
  dueDate: Date,
  // ... other fields
}
```

**Indexes:**
```javascript
- (companyId, assignedTo)
- (companyId, status)
- (companyId, dueDate)
```

**Data Isolation:** ✅
- ✅ GET all tasks: Filtered by `query.companyId = req.companyId`
- ✅ CREATE task: 
  - Auto-assigned `companyId` from token
  - Verifies assignedTo employee belongs to same company
  - Raises 403 if employee is from different company
- ✅ UPDATE task: 
  - Verified with `checkCompanyAccess()`
  - If reassigning to new employee, verifies new employee is from same company
- ✅ DELETE task: Verified with `checkCompanyAccess()`

---

## 🔒 Security Verification Points

### Per Request:

1. **Authentication Check** ✅
   ```javascript
   authenticate middleware
   → Validates JWT token
   → Extracts user information
   → Extracts companyId from token payload
   → Sets req.companyId
   ```

2. **Authorization Check** ✅
   ```javascript
   requireAdmin middleware (for admin actions)
   → Verifies req.user.type === 'admin'
   → Ensures only admins can create/delete
   ```

3. **Company Access Check** ✅
   ```javascript
   checkCompanyAccess(resource, req.companyId)
   → Verifies resource.companyId === req.companyId
   → Raises 403 Forbidden if mismatch
   ```

---

## 📊 API Endpoints - Multi-Tenant Behavior

### PROPERTIES

```
POST   /api/properties
       ├─ Auth: requireAdmin ✅
       ├─ Input: title, type, price, location, ...
       ├─ Auto-assign: companyId = req.companyId
       └─ Result: Property created ONLY for Sathish's company

GET    /api/properties
       ├─ Auth: authenticate ✅
       ├─ Query: { companyId: req.companyId, ... }
       └─ Result: Only Sathish's properties returned

GET    /api/properties/:id
       ├─ Auth: authenticate ✅
       ├─ Check: checkCompanyAccess(property, req.companyId) ✅
       └─ Result: 403 if property belongs to Dinesh

PUT    /api/properties/:id
       ├─ Auth: authenticate + requireAdmin ✅
       ├─ Check: checkCompanyAccess(property, req.companyId) ✅
       └─ Result: 403 if trying to update Dinesh's property

DELETE /api/properties/:id
       ├─ Auth: authenticate + requireAdmin ✅
       ├─ Check: checkCompanyAccess(property, req.companyId) ✅
       └─ Result: 403 if trying to delete Dinesh's property
```

---

### EMPLOYEES

```
POST   /api/employees
       ├─ Auth: requireAdmin ✅
       ├─ Input: name, email, phone, password
       ├─ Auto-assign: companyId = req.companyId
       ├─ Email check: Per-company unique
       └─ Result: Employee created ONLY for Sathish's company

GET    /api/employees
       ├─ Auth: authenticate + requireAdmin ✅
       ├─ Query: { role: 'employee', companyId: req.companyId }
       └─ Result: Only Sathish's employees returned

PUT    /api/employees/:id/status
       ├─ Auth: authenticate + requireAdmin ✅
       ├─ Check: checkCompanyAccess(employee, req.companyId) ✅
       └─ Result: 403 if trying to update Dinesh's employee
```

---

### TASKS

```
POST   /api/tasks
       ├─ Auth: authenticate + requireAdmin ✅
       ├─ Input: title, assignedTo (employee ID), dueDate, ...
       ├─ Verify: Employee must belong to req.companyId
       │         (raises 403 if from different company)
       ├─ Auto-assign: companyId = req.companyId
       │             createdBy = req.user.id
       └─ Result: Task created for Sathish's employee ONLY

GET    /api/tasks
       ├─ Auth: authenticate + requireAdmin ✅
       ├─ Query: { companyId: req.companyId }
       └─ Result: Only Sathish's tasks returned

PUT    /api/tasks/:id
       ├─ Auth: authenticate + requireAdmin ✅
       ├─ Check: checkCompanyAccess(task, req.companyId) ✅
       ├─ Verify: If reassigning to new employee:
       │         new employee must be from req.companyId
       └─ Result: 403 if trying to reassign task to Dinesh's employee

DELETE /api/tasks/:id
       ├─ Auth: authenticate + requireAdmin ✅
       ├─ Check: checkCompanyAccess(task, req.companyId) ✅
       └─ Result: 403 if trying to delete Dinesh's task

GET    /api/tasks/my-tasks (Employee view)
       ├─ Auth: authenticate + requireEmployee ✅
       ├─ Query: { assignedTo: req.user.id, companyId: req.companyId }
       └─ Result: Only tasks assigned to this employee in their company
```

---

## 🧪 Test Scenarios

### Scenario 1: Sathish Creates a Property

```
1. Sathish logs in at /company/signup
   Token: { companyId: "sathish_co_id", ... }

2. Sathish creates property:
   POST /api/properties
   {
     title: "Luxury Villa",
     type: "House",
     price: "5000000",
     ...
   }
   Header: Authorization: Bearer <sathish_token>

3. Backend processes:
   ✅ authenticate middleware extracts companyId
   ✅ requireAdmin checks role
   ✅ Property created with companyId: "sathish_co_id"
   
4. Result: ✅ SUCCESS
   Property belongs ONLY to Sathish's company
```

---

### Scenario 2: Dinesh Tries to View Sathish's Property

```
1. Dinesh logs in
   Token: { companyId: "dinesh_co_id", ... }

2. Dinesh tries to fetch all properties:
   GET /api/properties
   Header: Authorization: Bearer <dinesh_token>

3. Backend processes:
   ✅ authenticate middleware extracts Dinesh's companyId
   ✅ Query: { companyId: "dinesh_co_id" }
   ✅ MongoDB returns ONLY properties where companyId: "dinesh_co_id"

4. Result: ✅ Sathish's villa NOT in results
   (Dinesh gets empty array or only his own properties)
```

---

### Scenario 3: Sathish Adds an Employee

```
1. Sathish creates employee:
   POST /api/employees
   {
     name: "Rajesh Kumar",
     email: "rajesh@sathishrealty.com",
     phone: "+91-9000000000",
     password: "pass123"
   }
   Header: Authorization: Bearer <sathish_token>

2. Backend processes:
   ✅ authenticate extracts companyId
   ✅ requireAdmin checks Sathish is admin
   ✅ Email uniqueness check: No other "rajesh@..." in Sathish's company
   ✅ Employee created with companyId: "sathish_co_id"

3. Result: ✅ Rajesh is part of Sathish's company only
   Cannot be accessed by Dinesh
```

---

### Scenario 4: Sathish Assigns Task to His Employee

```
1. Sathish creates task:
   POST /api/tasks
   {
     title: "Follow up with lead",
     assignedTo: "rajesh_id",  // Sathish's employee
     dueDate: "2024-04-10",
     ...
   }
   Header: Authorization: Bearer <sathish_token>

2. Backend processes:
   ✅ authenticate extracts companyId: "sathish_co_id"
   ✅ requireAdmin checks Sathish is admin
   ✅ Verify Rajesh (employee) belongs to same company:
      checkCompanyAccess(rajesh, "sathish_co_id") = TRUE ✅
   ✅ Task created with:
      - assignedTo: "rajesh_id"
      - createdBy: "sathish_admin_id"
      - companyId: "sathish_co_id"

3. Result: ✅ Task created successfully for Rajesh
```

---

### Scenario 5: Sathish CANNOT Assign Task to Dinesh's Employee

```
1. Sathish tries to assign task to Dinesh's employee:
   POST /api/tasks
   {
     title: "Follow up",
     assignedTo: "dinesh_employee_id",  // Dinesh's employee!
     ...
   }
   Header: Authorization: Bearer <sathish_token>

2. Backend processes:
   → authenticate extracts companyId: "sathish_co_id"
   → Fetch employee: dinesh_employee_id
   → Check: checkCompanyAccess(dinesh_emp, "sathish_co_id")
   → dinesh_emp.companyId = "dinesh_co_id"
   → Mismatch! ❌

3. Result: ❌ 403 FORBIDDEN
   Error: "Employee does not belong to your company"
   Task NOT created
```

---

### Scenario 6: Rajesh Views His Tasks

```
1. Rajesh (Sathish's employee) logs in
   Token: { companyId: "sathish_co_id", type: "user", ... }

2. Rajesh fetches his tasks:
   GET /api/tasks/my-tasks
   Header: Authorization: Bearer <rajesh_token>

3. Backend processes:
   ✅ authenticate extracts Rajesh's companyId
   ✅ requireEmployee verifies he's an employee
   ✅ Query: { assignedTo: "rajesh_id", companyId: "sathish_co_id" }

4. Result: ✅ Only Rajesh's tasks from Sathish's company returned
   (Cannot see tasks from Dinesh's company)
```

---

## ✅ What's Protected

| Resource | Sathish | Dinesh |
|----------|---------|--------|
| **His Properties** | ✅ View, Add, Edit, Delete | ❌ Not visible |
| **Dinesh's Properties** | ❌ Not visible | ✅ View, Add, Edit, Delete |
| **His Employees** | ✅ View, Add, Edit, Deactivate | ❌ Not visible |
| **Dinesh's Employees** | ❌ Not visible | ✅ View, Add, Edit, Deactivate |
| **His Tasks** | ✅ Create, View, Assign to own employees, Edit, Delete | ❌ Cannot assign to Dinesh's employees |
| **Dinesh's Tasks** | ❌ Not visible, Cannot delete, Cannot reassign | ✅ View, Edit, Delete |
| **His Employee Performance** | ✅ View stats for his employees | ❌ Cannot see Dinesh's employee stats |

---

## 🛡️ Security Guarantees

✅ **Complete Company Isolation**
- No SQL injection can bypass companyId filtering
- companyId is extracted from JWT (cannot be forged by client)
- All queries include companyId in WHERE clause
- Compound indexes ensure fast filtering

✅ **Employee Assignment Protection**
- Cannot assign tasks to employees from other companies
- Attempting to do so raises 403 Forbidden

✅ **Data Ownership Verification**
- Every update/delete operation verifies `checkCompanyAccess()`
- Even if you know another company's resource ID, you cannot access it

✅ **Per-Company Employee Uniqueness**
- Email must be unique per company (not globally)
- Sathish and Dinesh can both have "john@company.com"

✅ **Token-Based Isolation**
- companyId comes from JWT token (server-issued, immutable)
- Client cannot change their companyId by modifying requests

---

## 🚀 How to Test It

### Using Postman/cURL:

**Step 1: Create two companies**

Company A (Sathish):
```bash
POST http://localhost:5000/api/auth/company/signup
{
  "companyName": "Sathish Realty",
  "companyEmail": "sathish@realty.com",
  "phoneNumber": "+91-9999999999",
  "adminName": "Sathish",
  "adminEmail": "sathish@realty.com",
  "adminPassword": "pass123"
}

# Get token_a from response
```

Company B (Dinesh):
```bash
POST http://localhost:5000/api/auth/company/signup
{
  "companyName": "Dinesh Properties",
  "companyEmail": "dinesh@prop.com",
  "phoneNumber": "+91-8888888888",
  "adminName": "Dinesh",
  "adminEmail": "dinesh@prop.com",
  "adminPassword": "pass456"
}

# Get token_b from response
```

**Step 2: Sathish adds property**

```bash
POST http://localhost:5000/api/properties
Authorization: Bearer token_a
{
  "title": "Sathish Properties - The Villa",
  "type": "House",
  "price": "5000000",
  "location": "Bangalore",
  "bedrooms": 4,
  "bathrooms": 3,
  "sqft": "3500",
  "description": "Luxury villa",
  "phone": "+91-9999999999",
  "area": "Indiranagar"
}

# Note: response includes companyId automatically assigned
```

**Step 3: Dinesh fetches properties**

```bash
GET http://localhost:5000/api/properties
Authorization: Bearer token_b

# Response: Empty array (Dinesh's company has no properties yet)
# Sathish's property NOT visible ✅
```

**Step 4: Sathish adds employee**

```bash
POST http://localhost:5000/api/employees
Authorization: Bearer token_a
{
  "name": "Rajesh Kumar",
  "email": "rajesh@sathish.com",
  "phone": "+91-9000000000",
  "password": "emp123"
}

# Get rajesh_id from response
```

**Step 5: Sathish creates task for Rajesh**

```bash
POST http://localhost:5000/api/tasks
Authorization: Bearer token_a
{
  "title": "Follow up with client",
  "assignedTo": "rajesh_id",
  "dueDate": "2024-04-15"
}

# Success ✅
```

**Step 6: Sathish tries to create task for non-existent employee**

```bash
POST http://localhost:5000/api/tasks
Authorization: Bearer token_a
{
  "title": "Task",
  "assignedTo": "dinesh_employee_id"
}

# Response: 403 Forbidden
# Error: "Employee does not belong to your company" ✅
```

---

## 📝 Summary

Your system has **enterprise-grade multi-tenant data isolation**:

- ✅ Properties are company-scoped
- ✅ Employees are company-scoped
- ✅ Tasks are company-scoped
- ✅ All read operations filter by companyId
- ✅ All write operations verify company ownership
- ✅ Cross-company operations are blocked

**Sathish sees ONLY Sathish's data.**
**Dinesh sees ONLY Dinesh's data.**
**Complete isolation guaranteed.**

---

## 🔗 Next Steps

Now that multi-tenancy is secured, you can build:
1. **Deal Pipeline UI** - Kanban board for deals
2. **Contact Management UI** - CRM table for contacts  
3. **Site Visit Calendar** - Schedule visits
4. **Commission Dashboard** - Track earnings

Ready to build the frontend?
