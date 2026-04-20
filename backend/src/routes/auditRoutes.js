import express from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import {
  getAuditLogs,
  getAuditLogById,
  searchAuditLogs,
  getUserActivitySummary,
  getAuditStatistics,
  getHighSeverityAlerts,
  getLoginAttempts,
  exportAuditLogs,
} from '../controllers/auditController.js';

const router = express.Router();

/**
 * Audit Log Routes
 * All routes require authentication
 * Access restricted by company
 */

// Apply authentication middleware to all routes
// Audit logs are sensitive - only admins can view
router.use(authenticate);
router.use(requireAdmin);

// Get audit logs with filtering
router.get('/logs', getAuditLogs);

// Get specific audit log
router.get('/logs/:id', getAuditLogById);

// Search audit logs
router.get('/search', searchAuditLogs);

// Get user activity summary
router.get('/user-activity', getUserActivitySummary);

// Get audit statistics
router.get('/statistics', getAuditStatistics);

// Get high severity alerts
router.get('/alerts', getHighSeverityAlerts);

// Get login attempts (security monitoring)
router.get('/login-attempts', getLoginAttempts);

// Export audit logs as CSV
router.get('/export', exportAuditLogs);

export default router;
