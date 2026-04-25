import express from 'express';
import { authenticate } from '../middleware/auth.js';
import * as paymentController from '../controllers/paymentController.js';

const router = express.Router();

router.post('/create-order', authenticate, paymentController.createOrder);
router.post('/verify', authenticate, paymentController.verifyPayment);

export default router;
