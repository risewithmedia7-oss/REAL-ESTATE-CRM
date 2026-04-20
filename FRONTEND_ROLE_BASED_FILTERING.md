# 🎨 Frontend: Role-Based Data Filtering & Clean UI

## Overview

This guide ensures the frontend displays only relevant data per user role and company, maintaining a clean, focused interface.

---

## 👥 Role-Based Data Visibility Matrix

### **Admin/Company Admin**
- ✅ **Dashboard**: Company-wide KPIs, team performance, revenue
- ✅ **Leads**: All company leads, filtering options, bulk actions
- ✅ **Deals**: All company deals with full pipeline visibility
- ✅ **Properties**: All company properties, inventory management
- ✅ **Team**: Employee roster, assignment tracking, performance metrics
- ✅ **Automation**: Create/edit/delete workflow rules
- ✅ **Settings**: Company configuration, team management
- ✅ **Analytics**: Full company analytics and reports
- ✅ **Audit**: View activity logs and security events

### **Employee**
- ✅ **My Leads**: Only assigned leads
- ✅ **My Deals**: Only assigned deals
- ✅ **My Tasks**: Only assigned tasks
- ✅ **My Schedule**: Site visits and appointments
- ✅ **Company Properties**: Browse all properties (for lead context)
- ❌ **Other Employees**: Cannot see peers' assignments or performance
- ❌ **Settings**: Cannot modify company settings
- ❌ **Automation**: Cannot create/edit workflow rules
- ❌ **Audit**: Cannot view activity logs

### **Seller**
- ✅ **My Properties**: Only their listed properties
- ✅ **Property Inquiries**: Leads related to their properties
- ✅ **My Deals**: Deals from their properties
- ✅ **My Earnings**: Commission tracking
- ❌ **Company Properties**: Cannot see other sellers' properties
- ❌ **Team Data**: Cannot see other employees
- ❌ **Settings**: Limited to profile/account settings only

### **Client**
- ✅ **My Bookings**: View their inquiries/bookings
- ✅ **Viewed Properties**: Properties they've shown interest in
- ✅ **My Profile**: Account and preference management
- ❌ **Company Data**: Cannot see internal metrics
- ❌ **Other Users**: Cannot see other clients or employees
- ❌ **Analytics**: Cannot view any reports

---

## 🔧 Implementation Patterns

### Pattern 1: Role-Based Component Rendering

```typescript
// src/components/RoleBasedView.tsx
import { useAuth } from '@/hooks/useAuth';

export const AdminOnlyView: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  
  if (user?.role !== 'admin') return null;
  return <>{children}</>;
};

export const EmployeeView: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  
  if (user?.role !== 'employee') return null;
  return <>{children}</>;
};

export const SellerView: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  
  if (user?.role !== 'seller') return null;
  return <>{children}</>;
};

// Usage:
export function Dashboard() {
  return (
    <>
      <AdminOnlyView>
        <AdminDashboard />
      </AdminOnlyView>
      
      <EmployeeView>
        <EmployeeDashboard />
      </EmployeeView>
      
      <SellerView>
        <SellerDashboard />
      </SellerView>
    </>
  );
}
```

### Pattern 2: Data Filtering in Queries

```typescript
// src/hooks/useLeads.ts
import { useQuery } from '@tanstack/react-query';
import { useAuth } from './useAuth';

export const useLeads = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['leads', user?.id, user?.role],
    queryFn: async () => {
      const params = new URLSearchParams();
      
      // Filter based on role
      if (user?.role === 'employee') {
        params.append('assignedTo', user.id); // Only assigned leads
      }
      
      const response = await fetch(
        `/api/leads?${params}`,
        { headers: { Authorization: `Bearer ${getToken()}` }}
      );
      
      return response.json();
    },
  });
};
```

### Pattern 3: Conditional UI Sections

```typescript
// src/pages/LeadsPage.tsx
import { useLeads } from '@/hooks/useLeads';
import { useAuth } from '@/hooks/useAuth';

export default function LeadsPage() {
  const { user } = useAuth();
  const { data: leads } = useLeads();

  return (
    <div className="space-y-6">
      {/* Show different title based on role */}
      <h1 className="text-3xl font-bold">
        {user?.role === 'admin' ? 'All Leads' : 'My Leads'}
      </h1>

      {/* Admin-specific features */}
      {user?.role === 'admin' && (
        <div className="flex gap-4">
          <button>Bulk Assign</button>
          <button>Export All</button>
          <button>Create Automation</button>
        </div>
      )}

      {/* Employee features */}
      {user?.role === 'employee' && (
        <div className="flex gap-4">
          <button>Follow Up</button>
          <button>Add Note</button>
        </div>
      )}

      {/* Data table - automatically filtered by hook */}
      <LeadsTable leads={leads} />
    </div>
  );
}
```

---

## 📋 Page-by-Page Implementation

### **1. Dashboard - Role-Specific KPIs**

```typescript
// src/pages/Dashboard.tsx
export default function Dashboard() {
  const { user } = useAuth();

  if (user?.role === 'admin') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Company-wide KPIs */}
        <KPICard label="Total Leads" value={245} />
        <KPICard label="Total Deals" value={48} />
        <KPICard label="Revenue" value="$2.4M" />
        <KPICard label="Conversion Rate" value="19.6%" />
        <KPICard label="Active Team" value={12} />
        
        {/* Charts */}
        <RevenueChart />
        <LeadsPipelineChart />
        <TeamPerformanceChart />
      </div>
    );
  }

  if (user?.role === 'employee') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Employee-specific KPIs */}
        <KPICard label="My Leads" value={15} />
        <KPICard label="My Deals" value={3} />
        <KPICard label="Tasks Today" value={7} />
        
        {/* Employee's activity */}
        <MyLeadsChart />
        <RecentTasks />
      </div>
    );
  }

  // Similar for seller, client
}
```

### **2. Leads Page - Filtered View**

```typescript
// src/pages/LeadsPage.tsx
export default function LeadsPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState({
    assignedTo: user?.role === 'employee' ? user.id : undefined,
    status: 'Active',
  });

  return (
    <div className="space-y-6">
      <PageHeader title={user?.role === 'admin' ? 'All Leads' : 'My Leads'} />

      {/* Filtering - Admin sees more filters */}
      <LeadsFilters 
        filters={filters} 
        onChange={setFilters}
        showAdvanced={user?.role === 'admin'}
      />

      {/* Admin: show all columns */}
      {user?.role === 'admin' && (
        <LeadsTable
          columns={['name', 'assignedTo', 'score', 'status', 'source', 'actions']}
        />
      )}

      {/* Employee: show only relevant columns */}
      {user?.role === 'employee' && (
        <LeadsTable
          columns={['name', 'score', 'status', 'nextFollowUp', 'actions']}
        />
      )}
    </div>
  );
}
```

### **3. Properties Page - Role-Aware**

```typescript
// src/pages/PropertiesPage.tsx
export default function PropertiesPage() {
  const { user } = useAuth();

  // Admin: manage inventory
  if (user?.role === 'admin') {
    return (
      <div>
        <PageHeader title="Property Inventory">
          <button className="btn-primary">Add Property</button>
        </PageHeader>

        <PropertiesGrid 
          showEditDelete={true}
          showLeadCount={true}
          showFinancials={true}
        />
      </div>
    );
  }

  // Employee: browse properties (read-only, for lead context)
  if (user?.role === 'employee') {
    return (
      <div>
        <PageHeader title="Company Properties" />
        
        <PropertiesGrid 
          showEditDelete={false}
          showLeadCount={false}
          interactive="view-only"
        />
      </div>
    );
  }

  // Seller: manage their properties
  if (user?.role === 'seller') {
    return (
      <div>
        <PageHeader title="My Properties">
          <button className="btn-primary">List New Property</button>
        </PageHeader>

        <PropertiesGrid 
          filters={{ sellerId: user.id }}
          showEditDelete={true}
          showOnlyOwn={true}
        />
      </div>
    );
  }
}
```

### **4. Team/Employee Management**

```typescript
// src/pages/TeamPage.tsx
export default function TeamPage() {
  const { user } = useAuth();

  // Only admins can see team management
  if (user?.role !== 'admin') {
    return <UnauthorizedPage />;
  }

  return (
    <div>
      <PageHeader title="Team Management">
        <button className="btn-primary">Add Employee</button>
      </PageHeader>

      <EmployeesTable 
        columns={[
          'name',
          'email',
          'role',
          'assignedLeads',
          'conversionRate',
          'status',
          'actions',
        ]}
      />

      {/* Admin features */}
      <AdminFeatures>
        <button>Bulk Assign Leads</button>
        <button>View Performance</button>
        <button>Manage Permissions</button>
      </AdminFeatures>
    </div>
  );
}
```

### **5. Automation Rules Page**

```typescript
// src/pages/AutomationPage.tsx
export default function AutomationPage() {
  const { user } = useAuth();

  // Only admins can create/edit automation
  if (user?.role !== 'admin') {
    return <UnauthorizedPage />;
  }

  return (
    <div>
      <PageHeader title="Workflow Automation">
        <button className="btn-primary">Create Rule</button>
      </PageHeader>

      {/* Admin creates rules */}
      <AutomationRulesTable 
        editable={true}
        showMetrics={true}
      />

      <AutomationTemplates />
    </div>
  );
}
```

---

## 🎯 Clean UI/UX Principles

### 1. **Hide Irrelevant Navigation**

```typescript
// src/components/Navigation.tsx
export function Navigation() {
  const { user } = useAuth();

  const navItems = {
    admin: [
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Leads', href: '/leads' },
      { label: 'Deals', href: '/deals' },
      { label: 'Properties', href: '/properties' },
      { label: 'Team', href: '/team' },
      { label: 'Automation', href: '/automation' },
      { label: 'Analytics', href: '/analytics' },
      { label: 'Settings', href: '/settings' },
    ],
    employee: [
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'My Leads', href: '/leads?assignedTo=me' },
      { label: 'My Deals', href: '/deals?assignedTo=me' },
      { label: 'My Tasks', href: '/tasks?assignedTo=me' },
      { label: 'Schedule', href: '/schedule' },
      { label: 'Properties', href: '/properties' },
    ],
    seller: [
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'My Properties', href: '/properties?sellerId=me' },
      { label: 'My Inquiries', href: '/leads?properties=mine' },
      { label: 'Earnings', href: '/earnings' },
    ],
    client: [
      { label: 'My Bookings', href: '/bookings' },
      { label: 'Saved Properties', href: '/saved' },
      { label: 'Profile', href: '/profile' },
    ],
  };

  return (
    <nav>
      {navItems[user?.role]?.map(item => (
        <NavLink key={item.href} {...item} />
      ))}
    </nav>
  );
}
```

### 2. **Remove Clutter from Cards/Tables**

```typescript
// src/components/LeadCard.tsx
export function LeadCard({ lead, userRole }) {
  return (
    <Card className="p-4">
      <h3 className="font-bold">{lead.name}</h3>
      <p className="text-sm text-muted-foreground">{lead.email}</p>

      {/* Show different actions based on role */}
      <div className="mt-4 flex gap-2">
        {userRole === 'admin' && (
          <>
            <button>Assign</button>
            <button>View Activity</button>
            <button>Convert to Deal</button>
          </>
        )}

        {userRole === 'employee' && (
          <>
            <button>Add Note</button>
            <button>Schedule Follow-up</button>
          </>
        )}

        {/* Seller doesn't see leads */}
      </div>
    </Card>
  );
}
```

### 3. **Simplify Forms by Role**

```typescript
// src/components/LeadForm.tsx
export function LeadForm({ userRole }) {
  return (
    <Form>
      <Input label="Name" required />
      <Input label="Email" required />
      <Input label="Phone" required />
      <TextArea label="Notes" />

      {/* Only admin creates custom fields */}
      {userRole === 'admin' && (
        <>
          <Select label="Source" options={sources} />
          <Select label="Assign to" options={employees} />
          <Input label="Lead Score" type="number" />
        </>
      )}

      {/* Employees just add notes */}
      {userRole === 'employee' && (
        <Select label="Priority" options={['Low', 'Medium', 'High']} />
      )}

      <SubmitButton />
    </Form>
  );
}
```

---

## 🔒 Security Checklist

- [ ] No data from other companies shown in any view
- [ ] Navigation only shows accessible pages for user role
- [ ] Forms don't expose fields the user shouldn't change
- [ ] Delete/Edit buttons only appear for owned resources
- [ ] Analytics show only data user has access to
- [ ] Export functions respect role permissions
- [ ] No console logs exposing company IDs or sensitive data
- [ ] API error messages don't leak data ownership info

---

## 📱 Responsive Design for Each Role

### Admin Dashboard
```
Desktop: Sidebar (fixed) + Main content (fluid)
Tablet: Collapsible sidebar + Grid layout
Mobile: Bottom nav + Stacked cards
```

### Employee Dashboard
```
Desktop: Sidebar + 3-column grid
Tablet: Top nav + 2-column grid
Mobile: Bottom nav + Single column
```

### Seller Dashboard
```
Desktop: Sidebar + Property grid
Tablet: Property grid (2 columns)
Mobile: Property grid (1 column)
```

---

## ✨ Polish & Feedback

### Loading States
- Show skeleton for role-appropriate data
- Don't load sections user can't access

### Empty States
- "No leads assigned yet" for employees
- "No properties listed" for sellers
- "No data available" with clear next steps

### Error Handling
- 403 Forbidden: "You don't have access to this"
- 404 Not Found: Don't mention resource existence
- Network Error: Retry with exponential backoff

---

## 🧪 Testing Role-Based Rendering

```typescript
describe('Dashboard Role-Based Rendering', () => {
  it('should show admin dashboard for admin users', () => {
    render(<Dashboard />, { initialUser: mockAdminUser });
    
    expect(screen.getByText('All Leads')).toBeInTheDocument();
    expect(screen.getByText('Team Performance')).toBeInTheDocument();
    expect(screen.getByText('Create Automation')).toBeInTheDocument();
  });

  it('should show employee dashboard for employee users', () => {
    render(<Dashboard />, { initialUser: mockEmployeeUser });
    
    expect(screen.getByText('My Leads')).toBeInTheDocument();
    expect(screen.queryByText('Team Performance')).not.toBeInTheDocument();
  });

  it('should not show admin-only pages to employees', () => {
    render(<TeamPage />, { initialUser: mockEmployeeUser });
    
    expect(screen.getByText('Unauthorized')).toBeInTheDocument();
  });
});
```

---

## 📚 Summary

By implementing these patterns, you create a CRM that:
- ✅ **Feels focused** - Users only see what's relevant
- ✅ **Prevents mistakes** - Can't modify data they shouldn't
- ✅ **Stays secure** - Role-based rendering + API filtering
- ✅ **Scales well** - Pattern-based implementation
- ✅ **Professional polish** - Clean UI per role

Each user sees only their "world" - leading to better UX and security.
