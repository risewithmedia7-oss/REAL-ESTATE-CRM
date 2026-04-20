import express from 'express';
import { authenticate, requireActiveCompany, requireCompanyAccess } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { scheduleSiteVisitSchema, updateSiteVisitSchema, completeSiteVisitSchema } from '../middleware/validate.js';
import * as siteVisitController from '../controllers/siteVisitController.js';

const router = express.Router();

// All routes require authentication and company access
router.use(authenticate);
router.use(requireCompanyAccess);
router.use(requireActiveCompany);

// ════════════════════════════════════════════════════════════
// SITE VISIT MANAGEMENT ROUTES
// ════════════════════════════════════════════════════════════

// Schedule site visit
router.post('/', validate(scheduleSiteVisitSchema), siteVisitController.scheduleSiteVisit);

// Get all site visits with filters
router.get('/', siteVisitController.getAllSiteVisits);

// Get employee schedule
router.get('/employee/schedule', siteVisitController.getEmployeeSchedule);

// Get site visit by ID
router.get('/:id', siteVisitController.getSiteVisitById);

// Complete site visit with feedback
router.patch('/:id/complete', validate(completeSiteVisitSchema), siteVisitController.completeSiteVisit);

// Update site visit details
router.put('/:id', validate(updateSiteVisitSchema), siteVisitController.updateSiteVisit);

// Cancel site visit
router.patch('/:id/cancel', siteVisitController.cancelSiteVisit);

// Delete site visit
router.delete('/:id', siteVisitController.deleteSiteVisit);

export default router;
