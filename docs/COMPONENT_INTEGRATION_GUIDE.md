# 🔌 COMPONENT INTEGRATION GUIDE

Quick step-by-step to wire the new components into pages.

---

## 1️⃣ WIRE KANBAN BOARD → AdminDeals

**File to Edit:** `src/pages/AdminDeals.tsx`

**Step 1:** Import the component at top
```typescript
import KanbanBoard from '@/components/KanbanBoard';
import { useAuth } from '@/components/AuthContext';
```

**Step 2:** Inside the component, get the company ID
```typescript
const { admin } = useAuth();
```

**Step 3:** Replace the kanban-like section with:
```typescript
<KanbanBoard companyId={admin?.companyId} />
```

**Result:** Full drag-and-drop deal pipeline with real-time updates ✅

---

## 2️⃣ WIRE ANALYTICS DASHBOARD → AdminAnalytics

**File to Edit:** `src/pages/AdminAnalytics.tsx`

**Step 1:** Import at top
```typescript
import AnalyticsDashboard from '@/components/AnalyticsDashboard';
import { useAuth } from '@/components/AuthContext';
```

**Step 2:** Get company ID
```typescript
const { admin } = useAuth();
```

**Step 3:** Replace placeholder content with:
```typescript
<AnalyticsDashboard companyId={admin?.companyId} />
```

**Result:** Charts, KPIs, employee performance metrics ✅

---

## 3️⃣ WIRE CALENDAR → AdminVisits

**File to Edit:** `src/pages/AdminVisits.tsx`

**Step 1:** Import at top
```typescript
import SiteVisitCalendar from '@/components/SiteVisitCalendar';
import { useAuth } from '@/components/AuthContext';
```

**Step 2:** Get company ID
```typescript
const { admin } = useAuth();
```

**Step 3:** Replace placeholder with:
```typescript
<SiteVisitCalendar companyId={admin?.companyId} />
```

**Result:** Interactive calendar + upcoming visits ✅

---

## 4️⃣ VERIFY API ENDPOINTS

All components expect these endpoints to exist:

### Deals API
```
GET /api/deals?companyId={id}
PATCH /api/deals/{id}  // For kanban stage updates
```

### Analytics API
```
GET /api/analytics?companyId={id}
Returns: {
  deals: [],
  monthlyData: [{month, revenue, dealsCount}]
}
```

### Visits API
```
GET /api/visits?companyId={id}
PATCH /api/visits/{id}  // For status updates
```

**Check:** Verify these routes exist and return data before wiring!

---

## 5️⃣ QUICK VALIDATION

After wiring, check:

- [ ] No TypeScript errors
- [ ] No console errors when loading pages
- [ ] Data loads (check Network tab)
- [ ] Drag & drop works in Kanban
- [ ] Charts render in Analytics
- [ ] Calendar shows visits

---

## 🐛 COMMON ISSUES

| Issue | Solution |
|-------|----------|
| "Cannot find module KanbanBoard" | Check import path, file must exist at `src/components/KanbanBoard.tsx` |
| "admin is undefined" | Make sure you have `const { admin } = useAuth()` |
| "Data not loading" | Check Network tab, verify API response includes `data` field |
| "Kanban not interactive" | Verify `/api/deals` PATCH endpoint exists |
| "Charts empty" | Verify `/api/analytics` returns monthlyData structure |

---

## ✅ FINAL CHECK

Once all 3 are wired, run:
```bash
npm run dev
```

Visit:
- http://localhost:5173/admin/deals → Should see Kanban board
- http://localhost:5173/admin/analytics → Should see charts & KPIs
- http://localhost:5173/admin/visits → Should see calendar

**All working?** → Ready for additional polish & testing! 🎉
