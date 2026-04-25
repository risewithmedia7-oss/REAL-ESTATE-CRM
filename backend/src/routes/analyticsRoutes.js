import express from 'express';
import {
  getAdminAnalytics,
  getAnalyticsReports,
  getDashboardSummary,
  getEmployeeAnalytics,
  getFollowUpReminders,
  getEmployeePerformanceMetrics,
  globalSearch,
} from '../controllers/analyticsController.js';
import {
  authenticate,
  requireActiveCompany,
  requireAdmin,
  requireCompanyAccess,
  requireEmployee,
} from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);
router.use(requireCompanyAccess);
router.use(requireActiveCompany);

// Admin routes
router.get('/admin/overview', requireAdmin, getAdminAnalytics);
router.get('/admin/performance', requireAdmin, getEmployeePerformanceMetrics);
router.get('/dashboard', requireAdmin, getDashboardSummary);
router.get('/reports', requireAdmin, getAnalyticsReports);

// Employee routes
router.get('/employee/summary', requireEmployee, getEmployeeAnalytics);
router.get('/employee/followups', getFollowUpReminders);

// Global search
router.get('/search', globalSearch);

export default router;
