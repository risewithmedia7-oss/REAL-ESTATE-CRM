import { z } from 'zod';

/**
 * Validation Middleware using Zod
 * Prevents invalid/malicious data from entering the system
 */

// ════════════════════════════════════════════════════════════
// SCHEMAS
// ════════════════════════════════════════════════════════════

// Authentication Schemas
export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const signupSchema = z.object({
  body: z.object({
    companyName: z.string().min(2, 'Company name required'),
    companyEmail: z.string().email('Invalid company email'),
    phoneNumber: z.string().min(10, 'Invalid phone number'),
    adminName: z.string().min(2, 'Admin name required'),
    adminEmail: z.string().email('Invalid admin email'),
    adminPassword: z.string().min(6, 'Password must be at least 6 characters'),
  }),
});

// User Schemas
export const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name required'),
    email: z.string().email('Invalid email'),
    phone: z.string().min(10, 'Invalid phone'),
    role: z.enum(['client', 'employee']).default('client'),
    companyId: z.string().optional(),
  }),
});

export const updateUserSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    email: z.string().email().optional(),
    phone: z.string().min(10).optional(),
    city: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

// Lead Schemas
export const createLeadSchema = z.object({
  body: z.object({
    leadName: z.string().min(2, 'Lead name required'),
    leadEmail: z.string().email('Invalid email'),
    leadPhone: z.string().min(10, 'Invalid phone'),
    propertyId: z.string().min(1, 'Property ID required'),
    leadSource: z.enum(['Website', 'Phone', 'Email', 'Walk-in', 'Referral', 'Social Media', 'Advertisement', 'Other']).optional(),
    assignedTo: z.string().optional(),
    budget: z.number().positive().optional(),
    timeline: z.string().optional(),
    leadStage: z.string().optional(),
    priority: z.enum(['Hot', 'Warm', 'Cold']).optional(),
    outcome: z.enum(['Pending', 'Won', 'Lost', 'Abandoned']).optional(),
  }),
});

export const createLeadFromBookingSchema = z.object({
  body: z.object({
    bookingId: z.string().min(1, 'Booking ID required'),
    propertyId: z.string().min(1, 'Property ID required'),
    assignedTo: z.string().optional(),
  }),
});

export const updateLeadSchema = z.object({
  body: z.object({
    leadStatus: z.enum(['New', 'Active', 'Qualified', 'Disqualified', 'Converted', 'Lost']).optional(),
    leadStage: z.enum(['Initial Interest', 'Contacted', 'Site Visit Scheduled', 'Site Visit Completed', 'Negotiation', 'Deal Created', 'Closed']).optional(),
    assignedTo: z.string().optional(),
    budget: z.number().positive().optional(),
    timeline: z.string().optional(),
    notes: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

// Deal Schemas
export const createDealSchema = z.object({
  body: z.object({
    dealName: z.string().min(2, 'Deal name required'),
    dealValue: z.number().positive('Deal value must be positive'),
    propertyId: z.string().min(1, 'Property ID required'),
    contactId: z.string().min(1, 'Contact ID required'),
    assignedTo: z.string().min(1, 'Assignment required'),
    expectedClosingDate: z.string().datetime().optional(),
    source: z.string().optional(),
    notes: z.string().optional(),
  }),
});

export const updateDealSchema = z.object({
  body: z.object({
    dealName: z.string().min(2).optional(),
    dealValue: z.number().positive().optional(),
    dealStage: z.string().optional(),
    dealStatus: z.enum(['Active', 'Won', 'Lost', 'On Hold']).optional(),
    expectedClosingDate: z.string().datetime().optional(),
    assignedTo: z.string().optional(),
    notes: z.string().optional(),
  }),
});

// Contact Schemas
export const createContactSchema = z.object({
  body: z.object({
    firstName: z.string().min(2, 'First name required'),
    lastName: z.string().min(2, 'Last name required'),
    email: z.string().email('Invalid email'),
    phone: z.string().min(10, 'Invalid phone'),
    contactType: z.enum(['Buyer', 'Seller', 'Investor', 'Tenant', 'Agent', 'Other']).optional(),
    source: z.enum(['Website', 'Phone', 'Email', 'Walk-in', 'Referral', 'Social Media', 'Advertisement', 'Other']).optional(),
    budget: z.number().positive().optional(),
    propertyType: z.array(z.string()).optional(),
    notes: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const updateContactSchema = z.object({
  body: z.object({
    firstName: z.string().min(2).optional(),
    lastName: z.string().min(2).optional(),
    email: z.string().email().optional(),
    phone: z.string().min(10).optional(),
    contactType: z.enum(['Buyer', 'Seller', 'Investor', 'Tenant', 'Agent', 'Other']).optional(),
    budget: z.number().positive().optional(),
    status: z.enum(['New', 'Active', 'Inactive', 'Converted', 'Lost']).optional(),
    notes: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

// Commission Schemas
export const createCommissionSchema = z.object({
  body: z.object({
    dealId: z.string().min(1, 'Deal ID required'),
    employeeId: z.string().min(1, 'Employee ID required'),
    dealValue: z.number().positive('Deal value must be positive'),
    commissionPercentage: z.number().min(0).max(100).optional(),
    bonusCommission: z.number().min(0).optional(),
    deductions: z.number().min(0).optional(),
  }),
});

export const updateCommissionSchema = z.object({
  body: z.object({
    status: z.enum(['Pending', 'Approved', 'Paid', 'On Hold', 'Disputed']).optional(),
    commissionPercentage: z.number().min(0).max(100).optional(),
    bonusCommission: z.number().min(0).optional(),
    deductions: z.number().min(0).optional(),
    notes: z.string().optional(),
  }),
});

// Site Visit Schemas
export const scheduleSiteVisitSchema = z.object({
  body: z.object({
    visitTitle: z.string().min(2, 'Visit title required'),
    dealId: z.string().min(1, 'Deal ID required'),
    contactId: z.string().min(1, 'Contact ID required'),
    propertyId: z.string().min(1, 'Property ID required'),
    assignedEmployee: z.string().min(1, 'Employee assignment required'),
    visitDate: z.string().datetime('Invalid date format'),
    visitTime: z.string().optional(),
    duration: z.number().positive().optional(),
  }),
});

export const updateSiteVisitSchema = z.object({
  body: z.object({
    visitTitle: z.string().min(2).optional(),
    visitDate: z.string().datetime().optional(),
    visitTime: z.string().optional(),
    duration: z.number().positive().optional(),
  }),
});

export const completeSiteVisitSchema = z.object({
  body: z.object({
    status: z.enum(['Completed', 'Cancelled', 'Rescheduled', 'No-Show']),
    feedback: z.object({
      clientInterest: z.enum(['Very High', 'High', 'Medium', 'Low', 'Not Interested']).optional(),
      clientFeedback: z.string().optional(),
      propertyCondition: z.string().optional(),
      notes: z.string().optional(),
      nextSteps: z.string().optional(),
    }).optional(),
  }),
});

// Property Schemas
export const createPropertySchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Title required'),
    description: z.string().min(10, 'Description required'),
    price: z.string().min(1, 'Price required'),
    type: z.enum(['House', 'Land', 'Apartment', 'Commercial', 'Villa', 'Townhouse', 'Office']),
    bedrooms: z.coerce.number().min(0).optional(),
    bathrooms: z.coerce.number().min(0).optional(),
    sqft: z.string().min(1, 'Area required'),
    location: z.string().min(3, 'Location required'),
    phone: z.string().min(10, 'Phone required'),
    status: z.enum(['Available', 'Sold', 'Pending', 'Rented', 'Under Maintenance']).optional(),
  }),
});

export const updatePropertySchema = z.object({
  body: z.object({
    title: z.string().min(3).optional(),
    description: z.string().min(10).optional(),
    price: z.string().min(1).optional(),
    type: z.enum(['House', 'Land', 'Apartment', 'Commercial', 'Villa', 'Townhouse', 'Office']).optional(),
    bedrooms: z.coerce.number().min(0).optional(),
    bathrooms: z.coerce.number().min(0).optional(),
    sqft: z.string().optional(),
    location: z.string().min(3).optional(),
    phone: z.string().min(10).optional(),
    status: z.enum(['Available', 'Sold', 'Pending', 'Rented', 'Under Maintenance']).optional(),
  }),
});

// ════════════════════════════════════════════════════════════
// MIDDLEWARE FACTORY
// ════════════════════════════════════════════════════════════

/**
 * Validate request data against a Zod schema
 * @param {ZodSchema} schema - Zod schema to validate against
 * @returns {Function} Express middleware function
 */
export const validate = (schema) => {
  return (req, res, next) => {
    try {
      const validated = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      // Replace request data with validated data
      req.body = validated.body || req.body;
      req.query = validated.query || req.query;
      req.params = validated.params || req.params;

      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const issues = error.issues || error.errors || [];
        const messages = issues.map(e => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: messages,
        });
      }
      next(error);
    }
  };
};;

export default validate;
