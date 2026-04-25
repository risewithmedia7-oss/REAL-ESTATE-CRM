import express from 'express';
import { authenticate, requireActiveCompany, requireCompanyAccess } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createLeadSchema,
  createLeadFromBookingSchema,
  updateLeadSchema,
} from '../middleware/validate.js';
import * as leadController from '../controllers/leadController.js';

const router = express.Router();

// All routes require authentication and company access
router.use(authenticate);
router.use(requireCompanyAccess);
router.use(requireActiveCompany);

// ════════════════════════════════════════════════════════════
// LEAD MANAGEMENT ROUTES
// ════════════════════════════════════════════════════════════

// Create lead from booking
router.post('/from-booking', validate(createLeadFromBookingSchema), leadController.createLeadFromBooking);

// Create lead manually
router.post('/', validate(createLeadSchema), leadController.createLead);

// Get all leads with filters
router.get('/', leadController.getAllLeads);

// Get leads by pipeline stage
router.get('/pipeline/all-stages', leadController.getLeadsByStage);

// Get top leads by score
router.get('/top', leadController.getTopLeads);

// Get lead by ID
router.get('/:id', leadController.getLeadById);

// Update lead
router.put('/:id', validate(updateLeadSchema), leadController.updateLead);

// Update lead stage
router.patch('/:id/stage', leadController.updateLeadStage);

// Qualify lead
router.patch('/:id/qualify', leadController.qualifyLead);

// Mark lead as lost
router.patch('/:id/lost', leadController.markLeadAsLost);

// Record interaction
router.patch('/:id/interaction', leadController.recordInteraction);

// Assign lead to employee
router.patch('/:id/assign', leadController.assignLead);

// Add call log
router.post('/:id/call-log', leadController.addCallLog);

// Add note
router.post('/:id/note', leadController.addNote);

// Convert lead to deal
router.post('/:id/convert', leadController.convertLeadToDeal);

// Delete lead
router.delete('/:id', leadController.deleteLead);

export default router;
