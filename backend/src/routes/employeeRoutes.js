import express from 'express';
import {
  createEmployee,
  getAllEmployees,
  getEmployeeProfile,
  updateEmployeeStatus,
  getEmployeeDashboardStats,
} from '../controllers/employeeController.js';
import {
  authenticate,
  requireActiveCompany,
  requireAdmin,
  requireCompanyAccess,
  requireEmployee,
} from '../middleware/auth.js';

const router = express.Router();

// Admin routes
router.post('/', authenticate, requireCompanyAccess, requireActiveCompany, requireAdmin, createEmployee);
router.get('/', authenticate, requireCompanyAccess, requireActiveCompany, requireAdmin, getAllEmployees);
router.put('/:employeeId/status', authenticate, requireCompanyAccess, requireActiveCompany, requireAdmin, updateEmployeeStatus);

// Employee routes
router.get('/profile', authenticate, requireCompanyAccess, requireActiveCompany, requireEmployee, getEmployeeProfile);
router.get('/dashboard/stats', authenticate, requireCompanyAccess, requireActiveCompany, requireEmployee, getEmployeeDashboardStats);

export default router;
