import express from 'express';
import { loginAdmin, signupCompany } from '../controllers/authController.js';
import { validate, loginSchema, signupSchema } from '../middleware/validate.js';

const router = express.Router();

// Admin login (single-tenant or multi-tenant)
router.post('/login', validate(loginSchema), loginAdmin);

// Company signup (Multi-Tenant: creates company + admin in one step)
router.post('/company/signup', validate(signupSchema), signupCompany);

// Admin registration is disabled - use backend CLI or seeding script

export default router;
