import User from '../models/User.js';
import VerificationToken from '../models/VerificationToken.js';
import { sendVerificationEmail, sendWelcomeEmail } from '../services/emailService.js';
import crypto from 'crypto';
import { resolveUniqueAccountByEmail } from '../utils/accountLookup.js';

/**
 * Send verification email to user
 */
export const sendVerificationEmailHandler = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Find user
    const { account: user, ambiguous } = await resolveUniqueAccountByEmail(User, email);
    if (!user || ambiguous) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already verified
    if (user.isVerified) {
      return res.status(400).json({ message: 'Email already verified' });
    }

    // Check if verification token already exists and not expired
    const existingToken = await VerificationToken.findOne({
      userId: user._id,
      type: 'email_verification',
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (existingToken && !existingToken.isExpired()) {
      return res.status(400).json({
        message: 'Verification email already sent. Please check your inbox.',
        expiresAt: existingToken.expiresAt,
      });
    }

    // Generate new token
    const token = VerificationToken.generateToken();
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    // Create verification token record
    const verificationRecord = new VerificationToken({
      userId: user._id,
      companyId: user.companyId,
      token: tokenHash,
      tokenHash: tokenHash,
      type: 'email_verification',
      purpose: 'Email verification for signup',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    await verificationRecord.save();

    // Build verification link
    const frontend_url = process.env.FRONTEND_URL || 'http://localhost:5173';
    const verificationLink = `${frontend_url}/verify-email?token=${token}&email=${encodeURIComponent(user.email)}`;

    // Send email
    await sendVerificationEmail(user.email, user.name, token, verificationLink);

    res.status(200).json({
      message: 'Verification email sent successfully',
      email: user.email,
      expiresAt: verificationRecord.expiresAt,
    });
  } catch (error) {
    console.error('Error sending verification email:', error);
    res.status(500).json({
      message: 'Failed to send verification email',
      error: error.message,
    });
  }
};

/**
 * Verify email with token
 */
export const verifyEmailHandler = async (req, res) => {
  try {
    const { token, email } = req.body;

    if (!token || !email) {
      return res.status(400).json({ message: 'Token and email are required' });
    }

    // Find user
    const { account: user, ambiguous } = await resolveUniqueAccountByEmail(User, email);
    if (!user || ambiguous) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already verified
    if (user.isVerified) {
      return res.status(400).json({ message: 'Email already verified' });
    }

    // Hash the token to match stored hash
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    // Find verification token
    const verificationRecord = await VerificationToken.findOne({
      userId: user._id,
      companyId: user.companyId || null,
      tokenHash: tokenHash,
      type: 'email_verification',
      used: false,
    });

    if (!verificationRecord) {
      return res.status(400).json({ message: 'Invalid or expired verification token' });
    }

    // Check if token is expired
    if (verificationRecord.isExpired()) {
      return res.status(400).json({
        message: 'Verification token has expired',
        expiresAt: verificationRecord.expiresAt,
      });
    }

    // Mark token as used
    await verificationRecord.markAsUsed();

    // Update user
    user.isVerified = true;
    user.verifiedAt = new Date();
    await user.save();

    // Send welcome email
    try {
      await sendWelcomeEmail(user.email, user.name);
    } catch (emailError) {
      console.warn('Failed to send welcome email:', emailError.message);
      // Don't fail the verification if welcome email fails
    }

    res.status(200).json({
      message: 'Email verified successfully',
      email: user.email,
      verified: true,
    });
  } catch (error) {
    console.error('Error verifying email:', error);
    res.status(500).json({
      message: 'Failed to verify email',
      error: error.message,
    });
  }
};

/**
 * Resend verification email
 */
export const resendVerificationEmailHandler = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Find user
    const { account: user, ambiguous } = await resolveUniqueAccountByEmail(User, email);
    if (!user || ambiguous) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already verified
    if (user.isVerified) {
      return res.status(400).json({ message: 'Email already verified' });
    }

    // Invalidate old tokens
    await VerificationToken.updateMany(
      {
        userId: user._id,
        type: 'email_verification',
        used: false,
      },
      { used: true, usedAt: new Date() }
    );

    // Generate new token
    const token = VerificationToken.generateToken();
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    // Create new verification token
    const verificationRecord = new VerificationToken({
      userId: user._id,
      companyId: user.companyId,
      token: tokenHash,
      tokenHash: tokenHash,
      type: 'email_verification',
      purpose: 'Resent verification email',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    await verificationRecord.save();

    // Build verification link
    const frontend_url = process.env.FRONTEND_URL || 'http://localhost:5173';
    const verificationLink = `${frontend_url}/verify-email?token=${token}&email=${encodeURIComponent(user.email)}`;

    // Send email
    await sendVerificationEmail(user.email, user.name, token, verificationLink);

    res.status(200).json({
      message: 'Verification email resent successfully',
      email: user.email,
      expiresAt: verificationRecord.expiresAt,
    });
  } catch (error) {
    console.error('Error resending verification email:', error);
    res.status(500).json({
      message: 'Failed to resend verification email',
      error: error.message,
    });
  }
};

/**
 * Get verification status
 */
export const getVerificationStatus = async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const { account: user, ambiguous } = await resolveUniqueAccountByEmail(User, email);
    if (!user || ambiguous) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({
      email: user.email,
      isVerified: user.isVerified,
      verifiedAt: user.verifiedAt,
    });
  } catch (error) {
    console.error('Error getting verification status:', error);
    res.status(500).json({
      message: 'Failed to get verification status',
      error: error.message,
    });
  }
};
