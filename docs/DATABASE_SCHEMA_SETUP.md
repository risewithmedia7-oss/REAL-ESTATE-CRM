# 💾 DATABASE SCHEMA SETUP - MongoDB Models

**Complete MongoDB schema definitions from Estate Luxe Glow. Copy-paste ready for your project.**

---

## 🗂️ TABLE OF CONTENTS

1. [Company Model](#company-model)
2. [Admin Model](#admin-model)
3. [User Model](#user-model)
4. [Property Model](#property-model)
5. [Contact Model](#contact-model)
6. [Booking Model](#booking-model)
7. [Deal Model](#deal-model)
8. [Commission Model](#commission-model)
9. [Task Model](#task-model)
10. [SiteVisit Model](#sitevisit-model)
11. [Additional Models](#additional-models)
12. [Indexing Strategy](#indexing-strategy)
13. [Relationships Map](#relationships-map)

---

## COMPANY MODEL

```javascript
// backend/src/models/Company.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const CompanySchema = new Schema(
  {
    // Basic Information
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    email: {
      type: String,
      required: [true, 'Company email is required'],
      unique: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    phone: {
      type: String,
      required: true,
      match: /^\+?[\d\s\-()]{10,}$/
    },
    website: {
      type: String,
      default: '',
      match: /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/
    },
    
    // Logo (Cloudinary URL)
    logo: {
      type: String,
      default: ''
    },
    
    // Address
    address: {
      street: String,
      city: String,
      state: String,
      zipcode: String,
      country: String
    },
    
    // Subscription Plan
    plan: {
      type: String,
      enum: ['free', 'pro', 'enterprise'],
      default: 'free'
    },
    
    // Plan Limits (how many of each resource)
    planLimit: {
      properties: { type: Number, default: 50 },
      employees: { type: Number, default: 5 },
      contacts: { type: Number, default: 500 },
      bookings: { type: Number, default: 1000 },
      storage: { type: Number, default: 1000 } // MB
    },
    
    // Subscription Status
    subscription: {
      status: {
        type: String,
        enum: ['active', 'cancelled', 'expired'],
        default: 'active'
      },
      renewalDate: Date,
      cancelledAt: Date
    },
    
    // Settings
    isActive: {
      type: Boolean,
      default: true
    },
    
    // Metadata
    totalProperties: { type: Number, default: 0 },
    totalEmployees: { type: Number, default: 0 },
    totalBookings: { type: Number, default: 0 },
    monthlyRevenue: { type: Number, default: 0 }
  },
  { 
    timestamps: true,
    collection: 'companies'
  }
);

// Indexes
CompanySchema.index({ email: 1 }, { unique: true });
CompanySchema.index({ name: 1 });
CompanySchema.index({ plan: 1 });
CompanySchema.index({ 'subscription.status': 1 });

module.exports = mongoose.model('Company', CompanySchema);
```

---

## ADMIN MODEL

```javascript
// backend/src/models/Admin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { Schema } = mongoose;

const AdminSchema = new Schema(
  {
    // Email (unique globally)
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    
    // Password (hashed)
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false // Don't return password by default
    },
    
    // Name
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    
    // Phone
    phone: {
      type: String,
      default: ''
    },
    
    // Role
    role: {
      type: String,
      enum: ['superadmin', 'admin'],
      default: 'admin'
    },
    
    // Company Association (null for superadmin)
    companyId: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
      required: function() {
        return this.role === 'admin';
      }
    },
    
    // Permissions (admin-specific)
    permissions: {
      type: [String],
      enum: [
        'ADMIN_PANEL_ACCESS',
        'CREATE_PROPERTIES',
        'MANAGE_PROPERTIES',
        'DELETE_PROPERTIES',
        'MANAGE_EMPLOYEES',
        'MANAGE_BOOKINGS',
        'MANAGE_CONTACTS',
        'MANAGE_DEALS',
        'MANAGE_COMMISSIONS',
        'VIEW_ANALYTICS',
        'APPROVE_COMMISSIONS',
        'MANAGE_SETTINGS',
        'VIEW_AUDIT_LOG'
      ],
      default: []
    },
    
    // Status
    isActive: {
      type: Boolean,
      default: true
    },
    
    // Last Login
    lastLogin: Date,
    
    // Two-factor authentication (optional)
    twoFactorEnabled: {
      type: Boolean,
      default: false
    },
    twoFactorSecret: {
      type: String,
      select: false
    }
  },
  { 
    timestamps: true,
    collection: 'admins'
  }
);

// Hash password before saving
AdminSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
AdminSchema.methods.comparePassword = async function(plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

// Indexes
AdminSchema.index({ email: 1 }, { unique: true });
AdminSchema.index({ companyId: 1 });
AdminSchema.index({ role: 1 });
AdminSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Admin', AdminSchema);
```

---

## USER MODEL

```javascript
// backend/src/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { Schema } = mongoose;

const UserSchema = new Schema(
  {
    // Email (globally unique)
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    
    // Password (hashed)
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false
    },
    
    // Name
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    
    // Phone
    phone: {
      type: String,
      default: ''
    },
    
    // Profile Picture (Cloudinary)
    profilePicture: {
      type: String,
      default: ''
    },
    
    // Role
    role: {
      type: String,
      enum: ['client', 'employee'],
      default: 'client'
    },
    
    // Company (if employee)
    companyId: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
      required: function() {
        return this.role === 'employee';
      }
    },
    
    // User Preferences
    preferences: {
      propertyType: [String], // Preferred property types
      budgetMin: Number,
      budgetMax: Number,
      notificationEmail: {
        type: Boolean,
        default: true
      },
      notificationSMS: {
        type: Boolean,
        default: false
      },
      language: {
        type: String,
        enum: ['en', 'fr', 'es'],
        default: 'en'
      },
      timezone: {
        type: String,
        default: 'UTC'
      }
    },
    
    // Inquiries (Array of property inquiries)
    inquiries: [{
      propertyId: Schema.Types.ObjectId,
      inquiredAt: Date
    }],
    
    // Email Verification
    emailVerified: {
      type: Boolean,
      default: false
    },
    emailVerifiedAt: Date,
    
    // Status
    isActive: {
      type: Boolean,
      default: true
    },
    
    // Last Login
    lastLogin: Date,
    
    // Bio
    bio: {
      type: String,
      default: ''
    }
  },
  { 
    timestamps: true,
    collection: 'users'
  }
);

// Hash password
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password
UserSchema.methods.comparePassword = async function(plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

// Indexes
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ companyId: 1, createdAt: -1 });
UserSchema.index({ role: 1 });
UserSchema.index({ emailVerified: 1 });

module.exports = mongoose.model('User', UserSchema);
```

---

## PROPERTY MODEL

```javascript
// backend/src/models/Property.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const PropertySchema = new Schema(
  {
    // Title & Description
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
      minlength: 3,
      maxlength: 200
    },
    
    description: {
      type: String,
      default: ''
    },
    
    // Property Type
    type: {
      type: String,
      enum: ['House', 'Apartment', 'Land', 'Commercial', 'Villa', 'Townhouse', 'Office', 'Other'],
      required: [true, 'Property type is required']
    },
    
    // Pricing
    price: {
      type: Number,
      required: [true, 'Price is required'],
      positive: true,
      max: 100000000
    },
    
    // Location
    location: {
      address: String,
      city: String,
      state: String,
      zipcode: String,
      country: String,
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      // Alternative area field for regional grouping
      area: String
    },
    
    // Property Specifications
    bedrooms: {
      type: Number,
      required: true,
      min: 0
    },
    
    bathrooms: {
      type: Number,
      required: true,
      min: 0
    },
    
    sqft: {
      type: Number,
      default: 0
    },
    
    lot_size: {
      type: Number,
      default: 0
    },
    
    // Year Built
    yearBuilt: {
      type: Number,
      default: null
    },
    
    // Features
    features: [{
      type: String,
      enum: [
        'Air Conditioning',
        'Balcony',
        'Basement',
        'Deck',
        'Elevator',
        'Fireplace',
        'Garage',
        'Garden',
        'Gym',
        'Heating',
        'Hot Tub',
        'Patio',
        'Pool',
        'Security System',
        'Tennis Court',
        'Terrace',
        'Parking',
        'Laundry',
        'WalkIn Closet'
      ]
    }],
    
    // Images (Cloudinary URLs)
    images: [{
      url: String,
      alt: String,
      isPrimary: { type: Boolean, default: false }
    }],
    
    // Property Status
    status: {
      type: String,
      enum: ['Available', 'Sold', 'Pending', 'Rented', 'Coming Soon'],
      default: 'Available'
    },
    
    // Agent Contact
    phone: {
      type: String,
      default: ''
    },
    
    email: {
      type: String,
      default: ''
    },
    
    // Multi-tenant Support
    companyId: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true
    },
    
    // Created by Admin/Employee
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
      required: true
    },
    
    // Last Updated by
    updatedBy: Schema.Types.ObjectId,
    
    // Additional Metadata
    views: {
      type: Number,
      default: 0
    },
    
    featured: {
      type: Boolean,
      default: false
    },
    
    taxInfo: {
      taxNumber: String,
      annualTax: Number
    },
    
    utilities: [String] // Included utilities
  },
  { 
    timestamps: true,
    collection: 'properties'
  }
);

// Indexes for performance
PropertySchema.index({ companyId: 1, createdAt: -1 });
PropertySchema.index({ status: 1, companyId: 1 });
PropertySchema.index({ type: 1, price: 1 });
PropertySchema.index({ 'location.area': 1 });
PropertySchema.index({ 'location.coordinates': '2dsphere' }); // Geospatial
PropertySchema.index({ featured: 1, status: 1 });
PropertySchema.index({ title: 'text', description: 'text' }); // Full-text search

module.exports = mongoose.model('Property', PropertySchema);
```

---

## CONTACT MODEL

```javascript
// backend/src/models/Contact.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const ContactSchema = new Schema(
  {
    // Basic Info
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    
    phone: {
      type: String,
      required: true
    },
    
    // Company & Job
    company: {
      type: String,
      default: ''
    },
    
    jobTitle: {
      type: String,
      default: ''
    },
    
    // Engagement Level
    engagementLevel: {
      type: String,
      enum: ['Cold', 'Warm', 'Hot', 'Converted'],
      default: 'Cold'
    },
    
    // Property Interest
    propertyInterest: [String], // Types of properties interested in
    budgetRange: {
      min: Number,
      max: Number
    },
    
    // Source of Contact
    source: {
      type: String,
      enum: ['Website', 'Phone', 'Email', 'Referral', 'Event', 'Advertisement', 'Social Media', 'Other'],
      default: 'Website'
    },
    
    // Tags
    tags: [String],
    
    // Notes
    notes: {
      type: String,
      default: ''
    },
    
    // Interaction History
    interactions: [{
      type: String, // Call, Email, Meeting, SMS, etc.
      date: Date,
      notes: String,
      outcome: String,
      duration: Number // minutes for calls
    }],
    
    // Last Contact
    lastContactDate: Date,
    lastContactType: String,
    
    // Next Follow-up
    nextFollowUp: Date,
    followUpNotes: String,
    
    // Multi-tenant
    companyId: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true
    },
    
    // Assigned Employee
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    
    // Status
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { 
    timestamps: true,
    collection: 'contacts'
  }
);

// Indexes
ContactSchema.index({ companyId: 1, engagementLevel: 1 });
ContactSchema.index({ email: 1 });
ContactSchema.index({ assignedTo: 1 });
ContactSchema.index({ tags: 1 });
ContactSchema.index({ lastContactDate: -1 });
ContactSchema.index({ name: 'text', email: 'text', phone: 'text' }); // Full-text search

module.exports = mongoose.model('Contact', ContactSchema);
```

---

## BOOKING MODEL

```javascript
// backend/src/models/Booking.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const BookingSchema = new Schema(
  {
    // Property Being Booked
    propertyId: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true
    },
    
    // Customer Info
    visitorName: {
      type: String,
      required: [true, 'Visitor name is required']
    },
    
    visitorEmail: {
      type: String,
      required: [true, 'Visitor email is required'],
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    
    visitorPhone: {
      type: String,
      required: [true, 'Visitor phone is required']
    },
    
    // Preferred Viewing Time
    preferredDate: {
      type: Date,
      required: true,
      index: true
    },
    
    preferredTime: String,
    
    duration: {
      type: Number,
      default: 30 // minutes
    },
    
    // Booking Status
    status: {
      type: String,
      enum: ['PENDING', 'CALLED', 'SCHEDULED', 'COMPLETED', 'CANCELLED'],
      default: 'PENDING',
      index: true
    },
    
    // Admin Action
    calledBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin'
    },
    
    calledAt: Date,
    
    // Notes
    notes: String,
    
    // Feedback (after viewing)
    feedback: {
      rating: Number, // 1-5
      comment: String,
      wouldRecommend: Boolean
    },
    
    // Multi-tenant
    companyId: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true
    },
    
    // Contact Association (optional)
    contactId: {
      type: Schema.Types.ObjectId,
      ref: 'Contact',
      default: null
    },
    
    // Notification Sent
    notificationSent: {
      type: Boolean,
      default: false
    },
    
    // Reminder Settings
    reminderSentAt: Date
  },
  { 
    timestamps: true,
    collection: 'bookings'
  }
);

// Indexes
BookingSchema.index({ companyId: 1, status: 1 });
BookingSchema.index({ propertyId: 1 });
BookingSchema.index({ preferredDate: 1 });
BookingSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Booking', BookingSchema);
```

---

## DEAL MODEL

```javascript
// backend/src/models/Deal.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const DealSchema = new Schema(
  {
    // Deal Info
    title: {
      type: String,
      required: [true, 'Deal title is required'],
      trim: true
    },
    
    description: String,
    
    // Property & Contact
    propertyId: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: true
    },
    
    contactId: {
      type: Schema.Types.ObjectId,
      ref: 'Contact',
      required: true
    },
    
    // Deal Value
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    
    probability: {
      type: Number,
      min: 0,
      max: 100,
      default: 50 // %
    },
    
    // Pipeline Stage
    stage: {
      type: String,
      enum: ['Interested', 'Negotiating', 'Offered', 'Pending', 'Closed Won', 'Closed Lost'],
      default: 'Interested',
      index: true
    },
    
    // Expected Close Date
    expectedCloseDate: Date,
    
    actualClosedDate: Date,
    
    // Assigned Employee
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    
    // Additional Details
    details: {
      keyContactPerson: String,
      negotiationNotes: String,
      terms: String,
      conditions: String
    },
    
    // Multi-tenant
    companyId: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true
    },
    
    // Activity Log
    activityLog: [{
      action: String,
      notes: String,
      date: { type: Date, default: Date.now },
      updatedBy: Schema.Types.ObjectId
    }],
    
    // Status Indicators
    isWon: Boolean,
    lostReason: String
  },
  { 
    timestamps: true,
    collection: 'deals'
  }
);

// Indexes
DealSchema.index({ companyId: 1, stage: 1 });
DealSchema.index({ assignedTo: 1 });
DealSchema.index({ expectedCloseDate: 1 });
DealSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Deal', DealSchema);
```

---

## COMMISSION MODEL

```javascript
// backend/src/models/Commission.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const CommissionSchema = new Schema(
  {
    // Deal Reference
    dealId: {
      type: Schema.Types.ObjectId,
      ref: 'Deal',
      required: true
    },
    
    // Employee/Sales Person
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    
    // Amount Calculation
    saleAmount: {
      type: Number,
      required: true
    },
    
    commissionPercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    
    amount: {
      type: Number,
      required: true
    },
    
    // Status Workflow
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'DISPUTED', 'PAID', 'CANCELLED'],
      default: 'PENDING',
      index: true
    },
    
    // Approval
    approvedBy: Schema.Types.ObjectId,
    approvalNotes: String,
    approvedAt: Date,
    
    // Dispute (if applicable)
    disputeReason: String,
    disputeNotes: String,
    
    // Payment
    paidBy: Schema.Types.ObjectId,
    paidAt: Date,
    paymentMethod: {
      type: String,
      enum: ['Bank Transfer', 'Check', 'Cash', 'Credit', 'Other']
    },
    
    paymentReference: String,
    
    // Taxes (if applicable)
    taxAmount: {
      type: Number,
      default: 0
    },
    
    netAmount: Number,
    
    // Multi-tenant
    companyId: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true
    },
    
    // Notes
    notes: String
  },
  { 
    timestamps: true,
    collection: 'commissions'
  }
);

// Indexes
CommissionSchema.index({ companyId: 1, status: 1 });
CommissionSchema.index({ employeeId: 1, status: 1 });
CommissionSchema.index({ paidAt: 1 });
CommissionSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Commission', CommissionSchema);
```

---

## TASK MODEL

```javascript
// backend/src/models/Task.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const TaskSchema = new Schema(
  {
    // Task Info
    title: {
      type: String,
      required: [true, 'Task title is required']
    },
    
    description: String,
    
    // Assignment
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    
    // Status & Priority
    status: {
      type: String,
      enum: ['TODO', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED'],
      default: 'TODO',
      index: true
    },
    
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium'
    },
    
    // Deadlines
    dueDate: {
      type: Date,
      required: true,
      index: true
    },
    
    completedAt: Date,
    
    // Related To
    linkedTo: {
      type: String, // 'Property', 'Contact', 'Deal', 'Booking'
      enum: ['Property', 'Contact', 'Deal', 'Booking', 'None']
    },
    
    linkedId: Schema.Types.ObjectId,
    
    // Sub-tasks (checklist)
    checklist: [{
      id: Schema.Types.ObjectId,
      title: String,
      completed: { type: Boolean, default: false }
    }],
    
    // Comments/Activity
    comments: [{
      author: Schema.Types.ObjectId,
      text: String,
      createdAt: { type: Date, default: Date.now }
    }],
    
    // Attachments
    attachments: [{
      url: String,
      filename: String,
      uploadedAt: Date
    }],
    
    // Multi-tenant
    companyId: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true
    },
    
    // Time Tracking (optional)
    estimatedHours: Number,
    actualHours: Number
  },
  { 
    timestamps: true,
    collection: 'tasks'
  }
);

// Indexes
TaskSchema.index({ companyId: 1, assignedTo: 1 });
TaskSchema.index({ dueDate: 1, status: 1 });
TaskSchema.index({ status: 1 });

module.exports = mongoose.model('Task', TaskSchema);
```

---

## SITEVISIT MODEL

```javascript
// backend/src/models/SiteVisit.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const SiteVisitSchema = new Schema(
  {
    // Property & Contact
    propertyId: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true
    },
    
    contactId: {
      type: Schema.Types.ObjectId,
      ref: 'Contact',
      required: true
    },
    
    // Client Info
    clientName: String,
    clientPhone: String,
    clientEmail: String,
    
    // Visit Scheduling
    visitDate: {
      type: Date,
      required: true,
      index: true
    },
    
    visitTime: String,
    
    duration: {
      type: Number,
      default: 30 // minutes
    },
    
    // Assigned Employee
    assignedEmployee: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    
    // Visit Status
    status: {
      type: String,
      enum: ['SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'],
      default: 'SCHEDULED',
      index: true
    },
    
    // Feedback & Notes
    feedback: {
      rating: { type: Number, min: 1, max: 5 },
      clientInterest: {
        type: String,
        enum: ['Very Interested', 'Interested', 'Not Interested', 'Undecided']
      },
      propertyCondition: String,
      comments: String
    },
    
    visitNotes: String,
    
    // Photos from Visit
    photos: [{
      url: String, // Cloudinary
      caption: String,
      uploadedAt: Date
    }],
    
    // Actions After Visit
    nextSteps: String,
    followUpNeeded: Boolean,
    followUpDate: Date,
    
    // Multi-tenant
    companyId: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true
    },
    
    // Color Coding (for calendar display)
    color: {
      type: String,
      enum: ['Blue', 'Green', 'Red'],
      default: 'Blue' // Blue=Scheduled, Green=Completed, Red=Cancelled
    }
  },
  { 
    timestamps: true,
    collection: 'site_visits'
  }
);

// Indexes
SiteVisitSchema.index({ companyId: 1, visitDate: -1 });
SiteVisitSchema.index({ propertyId: 1 });
SiteVisitSchema.index({ status: 1 });
SiteVisitSchema.index({ assignedEmployee: 1 });

module.exports = mongoose.model('SiteVisit', SiteVisitSchema);
```

---

## ADDITIONAL MODELS

### Audit Log Model

```javascript
// backend/src/models/AuditLog.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const AuditLogSchema = new Schema(
  {
    // User Info
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'Admin'
    },
    
    userEmail: String,
    
    // Action Details
    action: String, // CREATE, READ, UPDATE, DELETE, LOGIN, EXPORT, etc.
    
    entity: String, // Property, Contact, Booking, Deal, etc.
    
    entityId: Schema.Types.ObjectId,
    
    // Changes (for UPDATE actions)
    changes: {
      before: Schema.Types.Mixed,
      after: Schema.Types.Mixed
    },
    
    // Request Info
    endpoint: String,
    method: String, // GET, POST, PUT, DELETE
    ipAddress: String,
    userAgent: String,
    
    // Response
    status: Number,
    statusCode: Number,
    responseTime: Number, // milliseconds
    
    // Multi-tenant
    companyId: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true
    }
  },
  {
    timestamps: true,
    collection: 'audit_logs',
    // Auto-delete after 1 year
    expireAfterSeconds: 31536000
  }
);

// Indexes for reporting
AuditLogSchema.index({ userId: 1, createdAt: -1 });
AuditLogSchema.index({ companyId: 1, createdAt: -1 });
AuditLogSchema.index({ entity: 1, entityId: 1, createdAt: -1 });
AuditLogSchema.index({ action: 1 });

module.exports = mongoose.model('AuditLog', AuditLogSchema);
```

### Notification Model

```javascript
// backend/src/models/Notification.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const NotificationSchema = new Schema(
  {
    // User Recipient
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    
    // Type
    type: {
      type: String,
      enum: ['booking', 'deal', 'task', 'commission', 'system', 'alert'],
      required: true
    },
    
    // Content
    title: String,
    message: String,
    
    // Link
    link: String, // URL to navigate to
    actionUrl: String,
    
    // Status
    isRead: {
      type: Boolean,
      default: false
    },
    
    readAt: Date,
    
    // Priority
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    
    // Data
    data: Schema.Types.Mixed, // Additional context data
    
    // Expiration
    expiresAt: Date,
    
    // Multi-tenant
    companyId: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      index: true
    }
  },
  {
    timestamps: true,
    collection: 'notifications',
    // Auto-delete 30 days after creation
    expireAfterSeconds: 2592000
  }
);

// Indexes
NotificationSchema.index({ userId: 1, isRead: 1 });
NotificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', NotificationSchema);
```

### Reset Token Model

```javascript
// backend/src/models/ResetToken.js
const mongoose = require('mongoose');
const crypto = require('crypto');
const { Schema } = mongoose;

const ResetTokenSchema = new Schema(
  {
    // User
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
      required: true
    },
    
    // Hashed Token
    tokenHash: {
      type: String,
      required: true,
      unique: true
    },
    
    // Token Validity
    expiresAt: {
      type: Date,
      required: true,
      index: true
    },
    
    used: {
      type: Boolean,
      default: false
    },
    
    usedAt: Date,
    
    // Security
    ipAddress: String,
    userAgent: String,
    
    // Multi-tenant
    companyId: Schema.Types.ObjectId
  },
  {
    timestamps: true,
    collection: 'reset_tokens',
    // Auto-delete expired tokens
    expireAfterSeconds: 3600
  }
);

module.exports = mongoose.model('ResetToken', ResetTokenSchema);
```

---

## INDEXING STRATEGY

### Recommended Indexes by Use Case

```javascript
// Performance-critical indexes
// ============================

// Properties - by company and status
db.properties.createIndex({ companyId: 1, status: 1, createdAt: -1 })

// Properties - price range queries
db.properties.createIndex({ companyId: 1, price: 1, status: 1 })

// Bookings - by property and status
db.bookings.createIndex({ companyId: 1, propertyId: 1, status: 1 })

// Bookings - calendar view
db.bookings.createIndex({ companyId: 1, preferredDate: 1, status: 1 })

// Contacts - by engagement
db.contacts.createIndex({ companyId: 1, engagementLevel: 1, lastContactDate: -1 })

// Deals - by stage
db.deals.createIndex({ companyId: 1, stage: 1, expectedCloseDate: 1 })

// Tasks - by assignment and due date
db.tasks.createIndex({ companyId: 1, assignedTo: 1, dueDate: 1 })

// Commissions - status tracking
db.commissions.createIndex({companyId: 1, status: 1, paidAt: -1 })

// Text search indexes
// ===================

// Property search
db.properties.createIndex({ title: "text", description: "text", "location.city": "text" })

// Contact search
db.contacts.createIndex({ name: "text", email: "text", company: "text" })

// Audit log search
db.audit_logs.createIndex({ userEmail: "text", entity: "text", action: "text" })
```

---

## RELATIONSHIPS MAP

```
┌─────────────────────────────────────────────────────────────┐
│                       COMPANY (Root)                         │
│  One company owns all data below (multi-tenant isolation)    │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┬────────────┬──────────┐
        │              │              │            │          │
    ┌───▼──┐      ┌────▼────┐   ┌───▼──┐    ┌───▼──┐   ┌──▼───┐
    │ADMIN │      │ PROPERTY │   │USER  │    │CONTACT│  │BOOKING│
    └─┬────┘      │ (listing)│   │(empl)│    │(lead) │   │(request)
      │           └────┬─────┘   └───┬──┘    └───┬──┘   └──┬────┘
      │                │             │           │        │
      │         ┌──────┴──────┐      │           │     ┌──┘
      │         │             │      │           │     │
   ┌──▼───┐ ┌──▼──┐  ┌──────▼──┐ ┌──▼───┐   ┌──▼──┐ ┌▼──────┐
   │TASK  │ │DEAL │  │SITEVISIT│ │TASK  │   │DEAL │ │SITEVISIT
   └──────┘ └──┬──┘  │scheduler │ └──────┘   └──┬──┘ │follow-up
               │     └──────────┘              │     └────────┘
               │                               │
            ┌──▼───────────────────────────────▼──┐
            │        COMMISSION                    │
            │  (for completed deals ±tasks)        │
            └─────────────────────────────────────┘

Additional Models (Cross-cutting):
- AUDIT_LOG: Tracks all changes across system
- NOTIFICATION: Messages for users from any action
- RESET_TOKEN: Secure password resets
- VERIFICATION_TOKEN: Email verification
```

---

## CONNECTION SETUP

```javascript
// backend/config/database.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      retryWrites: true,
      w: 'majority',
      
      // Connection pool
      maxPoolSize: 10,
      minPoolSize: 5,
      
      // Timeouts
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      
      // Compatibility
      authSource: 'admin'
    });
    
    console.log(`MongoDB connected: ${conn.connection.host}`);
    
    // Create indexes on all models
    await require('../models/Company').collection.createIndexes();
    await require('../models/Admin').collection.createIndexes();
    // ... etc for all models
    
    return conn;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

module.exports = connectDB;
```

---

**All models are production-ready with proper validation, indexes, and relationships. Copy-paste directly into your project!**
