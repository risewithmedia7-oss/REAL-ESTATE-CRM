import express from 'express';
import { loginAdmin, signupCompany, getAdminProfile, updateAdminProfile, changeAdminPassword } from '../controllers/authController.js';
import { validate, loginSchema, signupSchema } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Auth routes
router.post('/login', validate(loginSchema), loginAdmin);
router.post('/company/signup', validate(signupSchema), signupCompany);

// Profile routes
router.get('/profile', authenticate, getAdminProfile);
router.put('/profile', authenticate, updateAdminProfile);
router.put('/change-password', authenticate, changeAdminPassword);

export default router;
