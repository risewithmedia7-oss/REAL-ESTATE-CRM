import express from 'express';
import { authenticate, requireActiveCompany, requireAdmin, requireCompanyAccess } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createCommissionSchema, updateCommissionSchema } from '../middleware/validate.js';
import * as commissionController from '../controllers/commissionController.js';

const router = express.Router();

// All routes require authentication and company access
router.use(authenticate);
router.use(requireCompanyAccess);
router.use(requireActiveCompany);

// ════════════════════════════════════════════════════════════
// COMMISSION MANAGEMENT ROUTES
// ════════════════════════════════════════════════════════════

// Create commission
router.post('/', requireAdmin, validate(createCommissionSchema), commissionController.createCommission);

// Get all commissions with filters
router.get('/', commissionController.getAllCommissions);

// Get employee earnings
router.get('/employee/:employeeId/earnings', commissionController.getEmployeeEarnings);

// Get commission by ID
router.get('/:id', commissionController.getCommissionById);

// Update commission (pending only)
router.put('/:id', requireAdmin, validate(updateCommissionSchema), commissionController.updateCommission);

// Approve commission
router.patch('/:id/approve', requireAdmin, commissionController.approveCommission);

// Mark commission as paid
router.patch('/:id/pay', requireAdmin, commissionController.markAsPaid);

// Dispute commission
router.patch('/:id/dispute', requireAdmin, commissionController.disputeCommission);

// Delete commission (pending only)
router.delete('/:id', requireAdmin, commissionController.deleteCommission);

export default router;
