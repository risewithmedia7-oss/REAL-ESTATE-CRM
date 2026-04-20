import express from 'express';
import { authenticate, requireActiveCompany, requireCompanyAccess } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createContactSchema, updateContactSchema } from '../middleware/validate.js';
import * as contactController from '../controllers/contactController.js';

const router = express.Router();

// All routes require authentication and company access
router.use(authenticate);
router.use(requireCompanyAccess);
router.use(requireActiveCompany);

// ════════════════════════════════════════════════════════════
// CONTACT MANAGEMENT ROUTES
// ════════════════════════════════════════════════════════════

// Create contact
router.post('/', validate(createContactSchema), contactController.createContact);

// Get all contacts with filters
router.get('/', contactController.getAllContacts);

// Get contacts by engagement level
router.get('/engagement/:engagementLevel', contactController.getContactsByEngagement);

// Get contact by ID
router.get('/:id', contactController.getContactById);

// Update contact
router.put('/:id', validate(updateContactSchema), contactController.updateContact);

// Log interaction (call, email, visit, etc)
router.post('/:id/interaction', contactController.logInteraction);

// Convert contact to deal
router.post('/:id/convert-to-deal', contactController.convertToDeal);

// Delete contact
router.delete('/:id', contactController.deleteContact);

export default router;
