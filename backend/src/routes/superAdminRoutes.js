import express from 'express';
import { authenticate, requireSuperAdmin } from '../middleware/auth.js';
import * as superAdminController from '../controllers/superAdminController.js';

const router = express.Router();

// All routes require authentication and Super Admin role
router.use(authenticate, requireSuperAdmin);

router.get('/companies', superAdminController.getCompanies);
router.patch('/companies/:id/approve', superAdminController.approveCompany);
router.patch('/companies/:id/reject', superAdminController.rejectCompany);
router.patch('/companies/:id/toggle-active', superAdminController.toggleCompanyActive);
router.get('/identities', superAdminController.getIdentities);
router.delete('/identities/:id', superAdminController.deleteIdentity);

export default router;
