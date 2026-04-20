import express from 'express';
import { authenticate, requireActiveCompany, requireCompanyAccess } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createDealSchema, updateDealSchema } from '../middleware/validate.js';
import * as dealController from '../controllers/dealController.js';

const router = express.Router();

// All routes require authentication and company access
router.use(authenticate);
router.use(requireCompanyAccess);
router.use(requireActiveCompany);

// ════════════════════════════════════════════════════════════
// DEAL MANAGEMENT ROUTES
// ════════════════════════════════════════════════════════════

// Create deal
router.post('/', validate(createDealSchema), dealController.createDeal);

// Get all deals with filters
router.get('/', dealController.getAllDeals);

// Get pipeline view (all stages)
router.get('/pipeline/all-stages', dealController.getDealsByStage);

// Get top leads (highest score)
router.get('/leads/top', dealController.getTopLeads);

// Get deal by ID
router.get('/:id', dealController.getDealById);

// Update deal
router.put('/:id', validate(updateDealSchema), dealController.updateDeal);

// Update deal stage (move through pipeline)
router.patch('/:id/stage', dealController.updateDealStage);

// Close deal (win/loss)
router.patch('/:id/close', dealController.closeDeal);

// Delete deal
router.delete('/:id', dealController.deleteDeal);

export default router;
