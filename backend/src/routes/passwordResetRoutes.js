import express from 'express';
import {
  forgotPasswordHandler,
  resetPasswordHandler,
  changePasswordHandler,
  validateResetTokenHandler,
} from '../controllers/passwordResetController.js';

const router = express.Router();

/**
 * Password Reset Routes
 */

// Request password reset (send email)
router.post('/forgot-password', forgotPasswordHandler);

// Reset password with token
router.post('/reset-password', resetPasswordHandler);

// Validate reset token (check if still valid)
router.get('/validate-token', validateResetTokenHandler);

// Change password (requires authentication)
// router.post('/change-password', authenticate, changePasswordHandler);

export default router;
