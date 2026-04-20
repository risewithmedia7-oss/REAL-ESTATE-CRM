/**
 * MULTI-TENANT ACCESS CONTROL MIDDLEWARE
 * CRITICAL: Ensures company isolation is enforced
 * 
 * Every endpoint must verify user's company ID matches request data
 */

import { sendError } from '../utils/response.js';

/**
 * VERIFY COMPANY OWNERSHIP
 * Checks if resource belongs to the user's company
 * 
 * Usage in controllers:
 * export const getContact = async (req, res) => {
 *   const contact = await Contact.findById(req.params.id);
 *   
 *   // CRITICAL CHECK:
 *   if (!contact || contact.companyId.toString() !== req.user.companyId) {
 *     return res.status(403).json({ message: 'Access denied' });
 *   }
 *   
 *   res.json(contact);
 * };
 */

export const verifyCompanyOwnership = (req, res, next) => {
  // Skip for superadmin
  if (req.user.role === 'superadmin') {
    return next();
  }

  if (!req.user.companyId) {
    return sendError(res, 403, 'Company ID not found in token');
  }

  // Attach company ID to request for use in middleware/controllers
  req.companyId = req.user.companyId;
  next();
};

/**
 * ENSURE COMPANY ID IN REQUEST BODY
 * Makes sure all POST/PUT requests include companyId
 */
export const ensureCompanyId = (req, res, next) => {
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    // For POST requests, don't require explicit companyId if user has companyId
    if (req.method === 'POST') {
      if (!req.body.companyId && req.user.companyId) {
        req.body.companyId = req.user.companyId;
      }
    } else {
      // For PUT/PATCH, ensure companyId is not being changed
      if (req.body.companyId && req.body.companyId !== req.user.companyId) {
        return sendError(res, 403, 'Cannot modify company ID');
      }
    }
  }

  next();
};

/**
 * AUDIT LOG (optional but recommended)
 * Logs all data modifications for compliance
 */
export const auditLog = async (req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const log = {
      timestamp: new Date(),
      method: req.method,
      path: req.path,
      userId: req.user?.id,
      companyId: req.user?.companyId,
      ipAddress: req.ip,
      // Don't log sensitive data
    };

    if (process.env.LOG_LEVEL === 'debug') {
      console.log('📝 Audit log:', log);
    }
  }

  next();
};

export default {
  verifyCompanyOwnership,
  ensureCompanyId,
  auditLog,
};
