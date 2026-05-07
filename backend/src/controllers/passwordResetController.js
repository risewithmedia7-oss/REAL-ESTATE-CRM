import User from '../models/User.js';
import Admin from '../models/Admin.js';
import ResetToken from '../models/ResetToken.js';
import { sendPasswordResetEmail } from '../services/emailService.js';
import crypto from 'crypto';
import { resolveUniqueAccountByEmail } from '../utils/accountLookup.js';

/**
 * Request password reset - sends reset email
 */
export const forgotPasswordHandler = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Find user
    let { account, ambiguous } = await resolveUniqueAccountByEmail(User, email);

    if (!account) {
      const adminLookup = await resolveUniqueAccountByEmail(Admin, email);
      account = adminLookup.account;
      ambiguous = adminLookup.ambiguous;
    }

    const user = account; 

    if (!user || ambiguous) {
      // For security, don't reveal if email exists
      return res.status(200).json({
        message: 'If an account with that email exists, a password reset link will be sent.',
      });
    }

    // Check if recent reset token already exists
    const recentToken = await ResetToken.findOne({
      userId: user._id,
      used: false,
      expiresAt: { $gt: new Date() },
      createdAt: { $gt: new Date(Date.now() - 10 * 60 * 1000) }, // Within 10 minutes
    });

    if (recentToken) {
      return res.status(200).json({
        message: 'A reset email was recently sent. Please check your inbox or try again in 10 minutes.',
      });
    }

    // Invalidate old unused tokens
    await ResetToken.updateMany(
      {
        userId: user._id,
        used: false,
      },
      { used: true, usedAt: new Date() }
    );

    // Generate new reset token
    const token = ResetToken.generateToken();
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    // Create reset token record
    const resetRecord = new ResetToken({
      userId: user._id,
      companyId: user.companyId,
      token: tokenHash,
      tokenHash: tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    await resetRecord.save();

    // Build reset link
    const frontend_url = process.env.FRONTEND_URL || 'http://localhost:8080';
    const resetLink = `${frontend_url}/reset-password?token=${token}&email=${encodeURIComponent(user.email)}`;

    // Send email
    await sendPasswordResetEmail(user.email, user.name, resetLink);

    // Always return same message for security
    res.status(200).json({
      message: 'If an account with that email exists, a password reset link will be sent.',
    });
  } catch (error) {
    console.error('Error requesting password reset:', error);
    res.status(500).json({
      message: 'Failed to process password reset request',
      error: error.message,
    });
  }
};

/**
 * Verify reset token and set new password
 */
export const resetPasswordHandler = async (req, res) => {
  try {
    const { token, email, newPassword, confirmPassword } = req.body;

    if (!token || !email || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    // Validate password strength
    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        message: 'Password must contain lowercase, uppercase, number, and special character',
      });
    }

    // Find user
    let { account, ambiguous } = await resolveUniqueAccountByEmail(User, email);

    if (!account) {
      const adminLookup = await resolveUniqueAccountByEmail(Admin, email);
      account = adminLookup.account;
      ambiguous = adminLookup.ambiguous;
    }

    const user = account; 

    if (!user || ambiguous) {
      return res.status(400).json({ message: 'Invalid reset request' });
    }

    // Hash the token to match stored hash
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    // Find reset token
    const resetRecord = await ResetToken.findOne({
      userId: user._id,
      companyId: user.companyId || null,
      tokenHash: tokenHash,
      used: false,
    });

    if (!resetRecord) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    // Check if token is expired
    if (resetRecord.isExpired()) {
      return res.status(400).json({
        message: 'Password reset link has expired. Please request a new one.',
        expiresAt: resetRecord.expiresAt,
      });
    }

    // Mark token as used
    await resetRecord.markAsUsed();

    // Update user password
    user.password = newPassword;
    user.loginAttempts = 0; // Reset login attempts
    user.lockUntil = null; // Unlock account if locked
    await user.save();

    res.status(200).json({
      message: 'Password reset successfully. You can now login with your new password.',
      email: user.email,
    });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({
      message: 'Failed to reset password',
      error: error.message,
    });
  }
};

/**
 * Change password (for authenticated users)
 */
export const changePasswordHandler = async (req, res) => {
  try {
    const { userId } = req.user; // From auth middleware
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'New passwords do not match' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify current password
    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Update password
    user.password = newPassword;
    user.loginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    res.status(200).json({
      message: 'Password changed successfully',
    });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({
      message: 'Failed to change password',
      error: error.message,
    });
  }
};

/**
 * Validate reset token (check if valid without resetting)
 */
export const validateResetTokenHandler = async (req, res) => {
  try {
    const { token, email } = req.query;

    if (!token || !email) {
      return res.status(400).json({ message: 'Token and email are required' });
    }

    const { account: user, ambiguous } = await resolveUniqueAccountByEmail(User, email);
    let account = user;

    if (!account) {
      const adminLookup = await resolveUniqueAccountByEmail(Admin, email);
      account = adminLookup.account;
    }

    if (!account || ambiguous) {
      return res.status(400).json({ message: 'Invalid reset request' });
    }


    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const resetRecord = await ResetToken.findOne({
      userId: user._id,
      companyId: user.companyId || null,
      tokenHash: tokenHash,
      used: false,
    });

    if (!resetRecord) {
      return res.status(400).json({ message: 'Invalid token' });
    }

    if (resetRecord.isExpired()) {
      return res.status(400).json({
        message: 'Token has expired',
        expiresAt: resetRecord.expiresAt,
      });
    }

    res.status(200).json({
      message: 'Token is valid',  
      valid: true,
      expiresAt: resetRecord.expiresAt,
    });
  } catch (error) {
    console.error('Error validating reset token:', error);
    res.status(500).json({
      message: 'Failed to validate token',
      error: error.message,
    });
  }
};
