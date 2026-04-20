import express from 'express';
import {
  sendVerificationEmailHandler,
  verifyEmailHandler,
  resendVerificationEmailHandler,
  getVerificationStatus,
} from '../controllers/verificationController.js';

const router = express.Router();

/**
 * Email Verification Routes
 */

// Send verification email to new user
router.post('/send-verification', sendVerificationEmailHandler);

// Verify email with token
router.post('/verify-email', verifyEmailHandler);

// Resend verification email
router.post('/resend-verification', resendVerificationEmailHandler);

// Get verification status
router.get('/status', getVerificationStatus);

export default router;
