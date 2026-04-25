# Multi-Tenant Data Leakage Audit Report

**Scan Date:** April 17, 2026  
**Scope:** `backend/src/controllers/` (18 controller files)  
**Status:** ⚠️ **CRITICAL ISSUES FOUND**

---

## Summary

Found **2 critical data leakage vulnerabilities** where database queries do NOT include `companyId` filtering, potentially exposing data across tenant boundaries.

---

## Critical Issues

### 1. ⚠️ **importExportController.js - getExportStats()**

**File:** [importExportController.js](importExportController.js#L239-L267)  
**Severity:** CRITICAL  
**Issue:** Export statistics endpoint returns UNFILTERED data from ALL companies

#### Problems:

**Line 239** - Missing companyId in countDocuments:
```javascript
const totalBookings = await Booking.countDocuments();
```
Should be:
```javascript
const totalBookings = await Booking.countDocuments(buildTenantQuery(req.companyId));
```

**Lines 240-247** - Missing companyId in aggregation pipeline:
```javascript
const byStatus = await Booking.aggregate([
  {
    $group: {
      _id: '$status',
      count: { $sum: 1 },
    },
  },
]);
```
Should include `$match` stage:
```javascript
const byStatus = await Booking.aggregate([
  { $match: buildTenantQuery(req.companyId) },  // ADD THIS
  {
    $group: {
      _id: '$status',
      count: { $sum: 1 },
    },
  },
]);
```

**Lines 248-256** - Missing companyId in aggregation pipeline (byPriority):
```javascript
const byPriority = await Booking.aggregate([
  {
    $group: {
      _id: '$priority',
      count: { $sum: 1 },
    },
  },
]);
```
Should include `$match` stage:
```javascript
const byPriority = await Booking.aggregate([
  { $match: buildTenantQuery(req.companyId) },  // ADD THIS
  {
    $group: {
      _id: '$priority',
      count: { $sum: 1 },
    },
  },
]);
```

#### Impact:
- Any authenticated user can see total booking counts for ALL companies
- Can see booking distribution by status across all companies
- Can see booking distribution by priority across all companies
- **Exposes sensitive business metrics**

---

### 2. ⚠️ **bookingController.js - bulkUpdateBookings()**

**File:** [bookingController.js](bookingController.js#L419)  
**Severity:** HIGH  
**Issue:** Query finds bookings without companyId filter, relies on post-query verification

#### Problem:

**Line 419** - Missing companyId in find query:
```javascript
const bookings = await Booking.find({ _id: { $in: bookingIds } });
```

While the code DOES verify access afterward (line 421-425):
```javascript
for (const booking of bookings) {
  if (!checkCompanyAccess(booking, req.companyId)) {
    return res.status(403).json({ message: '...' });
  }
}
```

#### Why It's Problematic:
1. **Information Leakage:** Query reveals which booking IDs exist across ALL companies (before access check)
2. **Performance:** Fetches all matching bookings then filters, instead of filtering in query
3. **Not Defense-in-Depth:** Failed access check means data was already exposed to the application layer
4. **Inconsistent Pattern:** All other queries use `buildTenantQuery()` or manual `companyId` filters

#### Recommended Fix:
```javascript
// Filter by both IDs AND companyId
const bookings = await Booking.find({ 
  _id: { $in: bookingIds },
  companyId: req.companyId  // ADD THIS
});
```

#### Impact:
- Medium severity because post-query verification catches actual unauthorized access
- However, violates multi-tenant security best practices
- Could be exploited with timing attacks or database pooling issues

---

## Files Reviewed (✅ No Issues)

The following controllers were audited and found to properly filter by `companyId`:

| File | Filtering Method | Status |
|------|------------------|--------|
| analyticsController.js | `buildTenantQuery()` | ✅ OK |
| auditController.js | `req.user?.companyId` in query | ✅ OK |
| automationController.js | `buildTenantQuery()` + `assertTenantAccess()` | ✅ OK |
| bookingController.js* | Mix of methods (see Issue #2) | ⚠️ PARTIAL |
| commissionController.js | `buildTenantQuery()` | ✅ OK |
| contactController.js | `buildTenantQuery()` | ✅ OK |
| dealController.js | `buildTenantQuery()` | ✅ OK |
| employeeController.js | `buildTenantQuery()` | ✅ OK |
| importExportController.js* | Incomplete filtering (see Issue #1) | ❌ FAILED |
| leadController.js | `buildTenantQuery()` | ✅ OK |
| notificationController.js | `userId` filtering (user-scoped) | ✅ OK |
| passwordResetController.js | Email-based lookup (auth endpoint) | ✅ OK |
| propertyController.js | Manual `companyId` checks | ✅ OK |
| siteVisitController.js | `buildTenantQuery()` + `assertTenantAccess()` | ✅ OK |
| taskController.js | Manual `companyId` checks | ✅ OK |
| userController.js | Email-based lookup (auth endpoint) | ✅ OK |
| verificationController.js | Email-based lookup (auth endpoint) | ✅ OK |
| authController.js | Company/Admin creation (auth endpoint) | ✅ OK |

---

## Remediation Steps

### Immediate Actions (Before Production):

#### 1. Fix importExportController.js
```bash
File: backend/src/controllers/importExportController.js
Lines: 239-267
Action: Add companyId filtering to all queries and aggregations
```

#### 2. Fix bookingController.js
```bash
File: backend/src/controllers/bookingController.js
Line: 419
Action: Add companyId filter to .find() query
```

### Implementation:

```javascript
// IN importExportController.js - getExportStats()
export const getExportStats = async (req, res) => {
  try {
    const query = buildTenantQuery(req.companyId);  // ADD THIS
    
    const totalBookings = await Booking.countDocuments(query);
    const byStatus = await Booking.aggregate([
      { $match: query },  // ADD THIS
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const byPriority = await Booking.aggregate([
      { $match: query },  // ADD THIS
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);
    // ... rest of function
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// IN bookingController.js - bulkUpdateBookings()
export const bulkUpdateBookings = async (req, res) => {
  try {
    const { bookingIds, status, employeeId, priority } = req.body;
    
    if (!bookingIds || bookingIds.length === 0) {
      return res.status(400).json({ message: 'Booking IDs required' });
    }
    
    // Filter by BOTH ID and companyId
    const bookings = await Booking.find({ 
      _id: { $in: bookingIds },
      companyId: req.companyId  // ADD THIS
    });
    
    // Verify we got all requested bookings (they exist and belong to company)
    if (bookings.length !== bookingIds.length) {
      return res.status(403).json({ message: 'One or more bookings not found or do not belong to your company' });
    }
    
    // ... rest of function
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

---

## Testing Checklist

After fixes, verify:

- [ ] **importExportController.js::getExportStats()**
  - [ ] User A can only see their company's booking stats
  - [ ] User B sees different stats (different company)
  - [ ] Stats don't change between users of different companies
  
- [ ] **bookingController.js::bulkUpdateBookings()**
  - [ ] Can update bookings in own company
  - [ ] Cannot update bookings from other company (403)
  - [ ] Invalid booking IDs return 403 (not found vs access denied)

---

## Security Best Practices Applied

✅ **All fixed queries will follow:**
1. Use `buildTenantQuery()` helper from `utils/tenant.js` for consistency
2. Include companyId in query object directly (not relying on post-query checks)
3. Use aggregation `$match` stage for filtering (not post-aggregation)
4. Return 403 Forbidden for access denials (not 404)
5. Never expose which resources exist across tenant boundaries

---

## Additional Notes

- **AuditLog filtering:** Uses `req.user?.companyId` - may want to standardize to `req.companyId`
- **Notification filtering:** Uses `userId` (user-scoped, not company-scoped) - this is correct for notifications
- **Auth controllers:** Password reset, verification, auth flows are appropriately email-scoped
- **buildTenantQuery():** Excellent helper function - being used consistently across 14+ controllers

---

## Files Generated

This audit will generate two files:
1. **MULTI_TENANT_SECURITY_AUDIT.md** - This report
2. **MULTI_TENANT_FIXES.md** - Ready-to-apply code changes

Date: April 17, 2026  
Auditor: Security Audit System  
Status: **AWAITING REMEDIATION**
