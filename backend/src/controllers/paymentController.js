import Razorpay from 'razorpay';
import crypto from 'crypto';
import Company from '../models/Company.js';
import { sendSuccess, sendError } from '../utils/response.js';

const getRazorpayInstance = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret',
  });
};

/**
 * CREATE RAZORPAY ORDER
 */
export const createOrder = async (req, res) => {
  try {
    const { amount, currency = 'INR', companyId } = req.body;

    if (!amount || !companyId) {
      return sendError(res, 400, 'Amount and companyId are required');
    }

    const razorpay = getRazorpayInstance();
    
    const options = {
      amount: amount * 100, // Razorpay works in paise
      currency,
      receipt: `receipt_${companyId}_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    
    return sendSuccess(res, 200, 'Order created', {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

/**
 * VERIFY PAYMENT SIGNATURE
 */
export const verifyPayment = async (req, res) => {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      companyId 
    } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret')
      .update(body.toString())
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      // Payment is valid
      const company = await Company.findById(companyId);
      if (company) {
        company.subscriptionStatus = 'active';
        company.isActive = true;
        await company.save();
      }

      return sendSuccess(res, 200, 'Payment verified successfully', { status: 'success' });
    } else {
      return sendError(res, 400, 'Invalid payment signature');
    }
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};
