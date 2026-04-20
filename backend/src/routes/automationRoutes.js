import express from 'express';
import {
  createAutomationRule,
  getAllAutomationRules,
  getRulesByTrigger,
  getAutomationRuleById,
  updateAutomationRule,
  deleteAutomationRule,
  toggleRuleStatus,
} from '../controllers/automationController.js';
import {
  authenticate,
  requireActiveCompany,
  requireAdmin,
  requireCompanyAccess,
} from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);
router.use(requireCompanyAccess);
router.use(requireActiveCompany);
router.use(requireAdmin);

// Admin routes
router.post('/', createAutomationRule);
router.get('/', getAllAutomationRules);
router.get('/trigger/:trigger', getRulesByTrigger);
router.get('/:id', getAutomationRuleById);
router.put('/:id', updateAutomationRule);
router.delete('/:id', deleteAutomationRule);
router.put('/:id/toggle', toggleRuleStatus);

export default router;
