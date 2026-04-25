# Multi-Tenant CRM - Quick Testing Guide

## 🧪 Testing Your New Multi-Tenant System

This guide helps you verify the multi-tenant implementation is working correctly.

---

## ✅ Test 1: Company Signup (Create New Tenant)

### Using cURL:
```bash
curl -X POST http://localhost:5000/api/auth/company/signup \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Tech Innovations Inc",
    "companyEmail": "info@techinnovations.com",
    "phoneNumber": "+1-555-0123",
    "adminName": "Alice Johnson",
    "adminEmail": "alice@techinnovations.com",
    "adminPassword": "SecurePassword123"
  }'
```

### Expected Response (201):
```json
{
  "message": "Company and admin created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "company": {
    "id": "65abc123def456ghi789",
    "name": "Tech Innovations Inc",
    "email": "info@techinnovations.com",
    "plan": "free"
  },
  "admin": {
    "id": "65abc123def456ghi790",
    "name": "Alice Johnson",
    "email": "alice@techinnovations.com",
    "role": "admin"
  }
}
```

**✅ What to verify:**
- Response includes `companyId` in company object
- Token is returned (use this for subsequent requests)
- Admin has role "admin" (not "superadmin")
- Company starts with "free" plan

---

## ✅ Test 2: Create Property (Auto-Assigned to Company)

### Using the token from Test 1:

```bash
curl -X POST http://localhost:5000/api/properties \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {TOKEN_FROM_TEST_1}" \
  -d '{
    "title": "Modern Tech Startup Office",
    "type": "Commercial",
    "price": "$750,000",
    "location": "San Francisco, CA",
    "bedrooms": 0,
    "bathrooms": 2,
    "sqft": "5000",
    "description": "Perfect for growing tech company",
    "features": ["High-Speed Internet", "Open Layout", "Meeting Rooms"],
    "phone": "+1-555-0123",
    "area": "Downtown"
  }'
```

### Expected Response (201):
```json
{
  "_id": "65abc123def456ghi791",
  "title": "Modern Tech Startup Office",
  "type": "Commercial",
  "companyId": "65abc123def456ghi789",  // ✅ AUTO-ASSIGNED!
  ...
}
```

**✅ What to verify:**
- Property has `companyId` matching the company from Test 1
- Property was created without explicitly providing companyId
- Status code is 201 Created

---

## ✅ Test 3: Create Property with DIFFERENT Company (Should Fail)

### Create a second company first:
```bash
# Create Company B
curl -X POST http://localhost:5000/api/auth/company/signup \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Real Estate Plus",
    "companyEmail": "info@realestateplus.com",
    "phoneNumber": "+1-555-9999",
    "adminName": "Bob Smith",
    "adminEmail": "bob@realestateplus.com",
    "adminPassword": "AnotherPassword123"
  }'
# Save the returned token as TOKEN_B
```

### Now try to access Company A's property with Company B's token:

```bash
curl -X GET http://localhost:5000/api/properties/65abc123def456ghi791 \
  -H "Authorization: Bearer {TOKEN_B}"
```

### Expected Response (403):
```json
{
  "message": "Access denied: Property does not belong to your company"
}
```

**✅ What to verify:**
- ✅ Company B cannot access Company A's property
- ✅ 403 Forbidden status is returned
- ✅ Data isolation is working!

---

## ✅ Test 4: Get All Properties (Company-Scoped)

### Company A gets properties:
```bash
curl -X GET http://localhost:5000/api/properties \
  -H "Authorization: Bearer {TOKEN_FROM_TEST_1}"
```

### Expected Response (200):
```json
[
  {
    "_id": "65abc123def456ghi791",
    "title": "Modern Tech Startup Office",
    "companyId": "65abc123def456ghi789",
    ...
  }
]
```

**✅ What to verify:**
- Returns ONLY properties with companyId matching company
- Properties from Company B are NOT included
- Query filtering by company is working

---

## ✅ Test 5: Create Booking (Lead)

```bash
curl -X POST http://localhost:5000/api/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {TOKEN_FROM_TEST_1}" \
  -d '{
    "propertyId": "65abc123def456ghi791",
    "date": "2024-02-20",
    "timeSlot": "2:00 PM - 3:00 PM"
  }'
```

### Expected Response (201):
```json
{
  "_id": "65abc123def456ghi792",
  "propertyId": "65abc123def456ghi791",
  "companyId": "65abc123def456ghi789",  // ✅ AUTO-ASSIGNED!
  "status": "Pending",
  "score": 50,
  "priority": "Cold",
  ...
}
```

**✅ What to verify:**
- Booking has `companyId` auto-assigned
- Booking assigned to the correct company
- Score and priority calculated

---

## ✅ Test 6: Create Employee (Joins Company)

```bash
curl -X POST http://localhost:5000/api/employees \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {TOKEN_FROM_TEST_1}" \
  -d '{
    "name": "Carol White",
    "email": "carol@techinnovations.com",
    "phone": "+1-555-0456",
    "password": "EmployeePass123"
  }'
```

### Expected Response (201):
```json
{
  "employee": {
    "id": "65abc123def456ghi793",
    "name": "Carol White",
    "email": "carol@techinnovations.com",
    "role": "employee",
    "companyId": "65abc123def456ghi789",  // ✅ AUTO-ASSIGNED!
    "isActive": true
  }
}
```

**✅ What to verify:**
- Employee has `companyId` matching company
- Employee auto-assigned to company
- Role is "employee" (not admin)

---

## ✅ Test 7: Assign Booking to Employee

```bash
# Save employee ID: 65abc123def456ghi793

curl -X POST http://localhost:5000/api/bookings/65abc123def456ghi792/assign \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {TOKEN_FROM_TEST_1}" \
  -d '{
    "employeeId": "65abc123def456ghi793"
  }'
```

### Expected Response (200):
```json
{
  "_id": "65abc123def456ghi792",
  "status": "Pending",
  "assignedTo": "65abc123def456ghi793",
  "companyId": "65abc123def456ghi789",
  ...
}
```

**✅ What to verify:**
- Booking assigned to employee successfully
- Employee must belong to same company
- Assignment persists

---

## ✅ Test 8: Create Task (Multi-Tenant)

```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {TOKEN_FROM_TEST_1}" \
  -d '{
    "title": "Follow up on tech startup office",
    "description": "Schedule property tour",
    "assignedTo": "65abc123def456ghi793",
    "relatedLeadId": "65abc123def456ghi792",
    "dueDate": "2024-02-22"
  }'
```

### Expected Response (201):
```json
{
  "_id": "65abc123def456ghi794",
  "title": "Follow up on tech startup office",
  "status": "pending",
  "companyId": "65abc123def456ghi789",  // ✅ AUTO-ASSIGNED!
  "assignedTo": "65abc123def456ghi793",
  ...
}
```

**✅ What to verify:**
- Task has `companyId` auto-assigned
- Task visible to company employees
- Task not visible to other companies

---

## ✅ Test 9: Cross-Company Access Denial

### Try to update Company A's property with Company B's token:

```bash
curl -X PUT http://localhost:5000/api/properties/65abc123def456ghi791 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {TOKEN_B}" \
  -d '{
    "price": "$999,999"
  }'
```

### Expected Response (403):
```json
{
  "message": "Access denied: Property does not belong to your company"
}
```

**✅ What to verify:**
- Company B cannot modify Company A's property
- 403 Forbidden returned
- Property price unchanged in database

---

## ✅ Test 10: Verify Data Isolation in Database

### SSH into your server and run MongoDB commands:

```javascript
// Connect to MongoDB
db = connect('mongodb://localhost:27017/your_db')

// Company A's company ID
const companyAId = ObjectId("65abc123def456ghi789")
const companyBId = ObjectId("65abc123def456ghi799")

// Count properties per company
db.properties.countDocuments({ companyId: companyAId })  // Should be 1
db.properties.countDocuments({ companyId: companyBId })  // Should be 0

// Count bookings per company
db.bookings.countDocuments({ companyId: companyAId })    // Should be 1
db.bookings.countDocuments({ companyId: companyBId })    // Should be 0

// Verify employees belong to their company
db.users.find({ role: 'employee', companyId: companyAId })  // Should show 1

// Verify NO cross-company data leakage
db.properties.find({ companyId: companyBId })  // Should be empty
```

**✅ What to verify:**
- No data exists for Company B (only Company A data)
- All records properly tagged with companyId
- Complete data isolation at database level

---

## 📊 Summary Checklist

- ✅ Company signup works and creates admin
- ✅ JWT tokens include companyId
- ✅ Properties auto-assigned to company
- ✅ Cross-company access returns 403
- ✅ Properties filtered by company
- ✅ Bookings auto-assigned to company  
- ✅ Employees auto-assigned to company
- ✅ Tasks auto-assigned to company
- ✅ Database shows proper data isolation
- ✅ No cross-company data leakage

---

## 🔧 Troubleshooting

### "No token provided"
- Make sure you're including `Authorization: Bearer {token}` header
- Token must be from a successful login/signup

### "Access denied: Resource does not belong to your company"
- You're using resources from a different company
- Make sure you're using the correct token for the company

### "Company is inactive"
- The company's `isActive` flag is false
- Change it in MongoDB or create a new company

### "Employee does not belong to your company"
- The employee was created for a different company
- Create a new employee with the correct company token

### Backend Error "Cannot find module"
- Run `npm install` in backend directory
- Restart the server
- Check `backend/src/models/Company.js` exists

---

## 🚀 Performance Testing

### Test with Large Dataset

```bash
# Create 100 properties for Company A
for i in {1..100}; do
  curl -X POST http://localhost:5000/api/properties \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer {TOKEN_A}" \
    -d "{ \"title\": \"Property $i\", \"type\": \"House\", ... }"
done

# Query time should be fast (< 100ms) due to indexing
time curl -X GET http://localhost:5000/api/properties \
  -H "Authorization: Bearer {TOKEN_A}"
```

**✅ Expected:**
- Fast response times (< 100ms) thanks to compound indexes
- All 100 properties returned
- No performance degradation

---

## 📝 API Response Codes Reference

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK - Request successful | GET /properties |
| 201 | Created - Resource created | POST /properties |
| 400 | Bad Request - Invalid data | Missing required field |
| 401 | Unauthorized - No token | Missing Authorization header |
| 403 | Forbidden - No access | Cross-company access |
| 404 | Not Found - Resource missing | Property not found |
| 500 | Server Error | Database connection failed |

---

## Next Steps After Verification

1. ✅ Test with your frontend
2. ✅ Create multiple companies
3. ✅ Verify frontend shows correct company context
4. ✅ Test role-based access (admin vs employee)
5. ✅ Load test with many companies
6. ✅ Prepare data migration script (if needed)
7. ✅ Deploy to production!

---

## Need Help?

Refer to:
- **API Guide:** `MULTI_TENANT_API_GUIDE.md`
- **Implementation Details:** `MULTI_TENANT_IMPLEMENTATION.md`
- **Code Files:** Check updated controllers and models

---

**Happy testing! 🎉**
