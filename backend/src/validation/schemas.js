import { z } from 'zod';

// ===== AUTH VALIDATION =====
export const loginAdminSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const signupCompanySchema = z.object({
  companyName: z.string().min(2, 'Company name required').max(100),
  companyEmail: z.string().email('Invalid company email'),
  phoneNumber: z.string().min(10, 'Valid phone number required'),
  adminName: z.string().min(2, 'Admin name required').max(100),
  adminEmail: z.string().email('Invalid admin email'),
  adminPassword: z.string().min(8, 'Password must be at least 8 characters').regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain uppercase, lowercase, and number'
  ),
});

export const resetPasswordSchema = z.object({
  email: z.string().email('Invalid email format'),
});

export const updatePasswordSchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string().min(8, 'Password must be at least 8 characters').regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain uppercase, lowercase, and number'
  ),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// ===== USER/CONTACT VALIDATION =====
export const createContactSchema = z.object({
  name: z.string().min(2, 'Name required').max(100),
  email: z.string().email('Invalid email').optional(),
  phone: z.string().min(10, 'Valid phone required').optional(),
  type: z.enum(['lead', 'client', 'prospect']).default('lead'),
  companyId: z.string().min(1, 'Company ID required'),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
  assignedTo: z.string().optional(),
});

export const updateContactSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(10).optional(),
  type: z.enum(['lead', 'client', 'prospect']).optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
  assignedTo: z.string().optional(),
});

// ===== PROPERTY VALIDATION =====
export const createPropertySchema = z.object({
  title: z.string().min(3, 'Title required').max(150),
  description: z.string().min(10, 'Description required').max(5000),
  type: z.enum(['house', 'apartment', 'land', 'commercial']),
  price: z.number().positive('Price must be positive'),
  location: z.string().min(5, 'Location required'),
  bedrooms: z.number().int().min(0).optional(),
  bathrooms: z.number().int().min(0).optional(),
  squareFeet: z.number().positive().optional(),
  amenities: z.array(z.string()).optional(),
  images: z.array(z.string()).optional(),
  companyId: z.string().min(1, 'Company ID required'),
  phone: z.string().min(10, 'Valid phone required'),
  availability: z.boolean().default(true),
});

export const updatePropertySchema = z.object({
  title: z.string().min(3).max(150).optional(),
  description: z.string().min(10).max(5000).optional(),
  type: z.enum(['house', 'apartment', 'land', 'commercial']).optional(),
  price: z.number().positive().optional(),
  location: z.string().min(5).optional(),
  bedrooms: z.number().int().min(0).optional(),
  bathrooms: z.number().int().min(0).optional(),
  squareFeet: z.number().positive().optional(),
  amenities: z.array(z.string()).optional(),
  images: z.array(z.string()).optional(),
  phone: z.string().min(10).optional(),
  availability: z.boolean().optional(),
});

// ===== BOOKING VALIDATION =====
export const createBookingSchema = z.object({
  visitorName: z.string().min(2, 'Name required'),
  visitorEmail: z.string().email('Invalid email'),
  visitorPhone: z.string().min(10, 'Valid phone required'),
  propertyId: z.string().min(1, 'Property ID required'),
  preferredTime: z.string().datetime().optional(),
  notes: z.string().max(500).optional(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']),
});

// ===== DEAL VALIDATION =====
export const createDealSchema = z.object({
  title: z.string().min(3, 'Title required').max(150),
  contactId: z.string().min(1, 'Contact ID required'),
  propertyId: z.string().min(1, 'Property ID required'),
  stage: z.enum(['lead', 'negotiation', 'offer', 'inspection', 'closed']).default('lead'),
  value: z.number().positive('Deal value must be positive'),
  expectedCloseDate: z.string().datetime().optional(),
  companyId: z.string().min(1, 'Company ID required'),
  assignedTo: z.string().optional(),
  notes: z.string().max(1000).optional(),
});

export const updateDealSchema = z.object({
  title: z.string().min(3).max(150).optional(),
  stage: z.enum(['lead', 'negotiation', 'offer', 'inspection', 'closed']).optional(),
  value: z.number().positive().optional(),
  expectedCloseDate: z.string().datetime().optional(),
  assignedTo: z.string().optional(),
  notes: z.string().max(1000).optional(),
});

// ===== TASK VALIDATION =====
export const createTaskSchema = z.object({
  title: z.string().min(3, 'Title required').max(150),
  description: z.string().max(1000).optional(),
  assignedTo: z.string().min(1, 'Assignee required'),
  dueDate: z.string().datetime('Valid date required'),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  status: z.enum(['todo', 'in-progress', 'completed']).default('todo'),
  relatedDealId: z.string().optional(),
  relatedContactId: z.string().optional(),
  companyId: z.string().min(1, 'Company ID required'),
});

export const updateTaskSchema = z.object({
  title: z.string().min(3).max(150).optional(),
  description: z.string().max(1000).optional(),
  assignedTo: z.string().optional(),
  dueDate: z.string().datetime().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  status: z.enum(['todo', 'in-progress', 'completed']).optional(),
});

// ===== SITE VISIT VALIDATION =====
export const createSiteVisitSchema = z.object({
  contactId: z.string().min(1, 'Contact ID required'),
  propertyId: z.string().min(1, 'Property ID required'),
  scheduledDate: z.string().datetime('Valid date required'),
  notes: z.string().max(1000).optional(),
  companyId: z.string().min(1, 'Company ID required'),
});

export const updateSiteVisitSchema = z.object({
  scheduledDate: z.string().datetime().optional(),
  status: z.enum(['scheduled', 'completed', 'cancelled']).optional(),
  feedback: z.string().max(2000).optional(),
  notes: z.string().max(1000).optional(),
});

// ===== COMMISSION VALIDATION =====
export const createCommissionSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID required'),
  dealId: z.string().min(1, 'Deal ID required'),
  amount: z.number().positive('Amount must be positive'),
  percentage: z.number().min(0).max(100).optional(),
  companyId: z.string().min(1, 'Company ID required'),
  notes: z.string().max(500).optional(),
});

export const updateCommissionSchema = z.object({
  amount: z.number().positive().optional(),
  percentage: z.number().min(0).max(100).optional(),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  notes: z.string().max(500).optional(),
});

// ===== COMPANY VALIDATION =====
export const updateCompanySchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(10).optional(),
  logo: z.string().url().optional(),
  description: z.string().max(500).optional(),
  address: z.string().max(200).optional(),
  city: z.string().max(50).optional(),
  state: z.string().max(50).optional(),
  zipCode: z.string().max(20).optional(),
});

// ===== PAGINATION =====
export const paginationSchema = z.object({
  page: z.string().default('1').transform(Number).pipe(z.number().min(1)),
  limit: z.string().default('10').transform(Number).pipe(z.number().min(1).max(100)),
  sort: z.string().default('-createdAt').optional(),
  search: z.string().optional(),
});

// Validation middleware factory
export const validateRequest = (schema) => {
  return (req, res, next) => {
    try {
      const data = schema.parse(req.body);
      req.body = data;
      next();
    } catch (error) {
      if (error.errors) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        });
      }
      res.status(400).json({
        success: false,
        message: 'Validation error',
        error: error.message,
      });
    }
  };
};
