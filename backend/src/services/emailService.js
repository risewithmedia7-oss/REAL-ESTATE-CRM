import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Email Service
 * Handles all email communication for the application
 */

// Initialize email transporter
let transporter;

const initializeTransporter = () => {
  if (transporter) return transporter;

  const emailConfig = {
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  };

  // For development, use simulation if no credentials provided
  if (!emailConfig.auth.user || !emailConfig.auth.pass || emailConfig.auth.pass === 'your_app_password_here') {
    console.warn('⚠️  Email credentials not configured. Using Console Simulation Mode.');
    transporter = {
      sendMail: async (options) => {
        console.log('\n--- 📧 EMAIL SIMULATION ---');
        console.log(`TO:      ${options.to}`);
        console.log(`SUBJECT: ${options.subject}`);
        console.log(`FROM:    ${options.from}`);
        console.log('--- CONTENT START ---');
        console.log(options.text || ' (No text content)');
        console.log('--- CONTENT END ---\n');
        return { response: '250 OK: Simulated Message' };
      },
      verify: async () => true,
    };
    return transporter;
  }

  transporter = nodemailer.createTransport(emailConfig);
  return transporter;
};

/**
 * Send email verification link
 */
export const sendVerificationEmail = async (email, userName, verificationToken, verificationLink) => {
  try {
    const transport = initializeTransporter();

    const mailOptions = {
      from: `Estate Luxe Glow <${process.env.EMAIL_USER || 'noreply@estateluxeglow.com'}>`,
      to: email,
      subject: 'Verify Your Email Address - Estate Luxe Glow',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #2a1f1a 0%, #8b2e1a 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
              .button { background-color: #8b2e1a; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
              .button:hover { background-color: #a63723; }
              .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
              .code { background: #e0e0e0; padding: 10px; border-radius: 5px; font-family: monospace; text-align: center; margin: 15px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Estate Luxe Glow</h1>
                <p>Email Verification</p>
              </div>
              <div class="content">
                <h2>Welcome, ${userName}!</h2>
                <p>Thank you for signing up. Please verify your email address to complete your registration.</p>
                
                <p>Click the button below to verify your email:</p>
                <center>
                  <a href="${verificationLink}" class="button">Verify Email Address</a>
                </center>
                
                <p>Or copy and paste this link in your browser:</p>
                <p>${verificationLink}</p>
                
                <p>This link will expire in 24 hours.</p>
                
                <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
                
                <p><strong>Security Note:</strong> If you did not sign up for this account, please ignore this email.</p>
              </div>
              <div class="footer">
                <p>&copy; 2026 Estate Luxe Glow. All rights reserved.</p>
                <p>This is an automated message. Please do not reply to this email.</p>
              </div>
            </div>
          </body>
        </html>
      `,
      text: `
Welcome, ${userName}!

Thank you for signing up. Please verify your email address to complete your registration.

Click this link to verify your email: ${verificationLink}

This link will expire in 24 hours.

If you did not sign up for this account, please ignore this email.

Estate Luxe Glow
      `,
    };

    const info = await transport.sendMail(mailOptions);
    console.log('✅ Verification email sent:', info.response);
    return info;
  } catch (error) {
    console.error('❌ Error sending verification email:', error.message);
    throw new Error(`Failed to send verification email: ${error.message}`);
  }
};

/**
 * Send password reset email
 */
export const sendPasswordResetEmail = async (email, userName, resetLink) => {
  try {
    const transport = initializeTransporter();

    const mailOptions = {
      from: `Estate Luxe Glow <${process.env.EMAIL_USER || 'noreply@estateluxeglow.com'}>`,
      to: email,
      subject: 'Reset Your Password - Estate Luxe Glow',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #2a1f1a 0%, #8b2e1a 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
              .button { background-color: #8b2e1a; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
              .button:hover { background-color: #a63723; }
              .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
              .warning { background: #fff3cd; border: 1px solid #ffc107; padding: 12px; border-radius: 5px; margin: 15px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Estate Luxe Glow</h1>
                <p>Password Reset Request</p>
              </div>
              <div class="content">
                <h2>Hi ${userName},</h2>
                <p>We received a request to reset your password. Click the button below to create a new password:</p>
                
                <center>
                  <a href="${resetLink}" class="button">Reset Password</a>
                </center>
                
                <p>Or copy and paste this link in your browser:</p>
                <p>${resetLink}</p>
                
                <p>This link will expire in 1 hour.</p>
                
                <div class="warning">
                  <strong>⚠️ Security Alert:</strong> If you did not request a password reset, please ignore this email and your password will remain unchanged. If you believe this is suspicious activity, please contact support immediately.
                </div>
              </div>
              <div class="footer">
                <p>&copy; 2026 Estate Luxe Glow. All rights reserved.</p>
                <p>This is an automated message. Please do not reply to this email.</p>
              </div>
            </div>
          </body>
        </html>
      `,
      text: `
Hi ${userName},

We received a request to reset your password. Click this link to create a new password:

${resetLink}

This link will expire in 1 hour.

If you did not request a password reset, please ignore this email.

Estate Luxe Glow
      `,
    };

    const info = await transport.sendMail(mailOptions);
    console.log('✅ Password reset email sent:', info.response);
    return info;
  } catch (error) {
    console.error('❌ Error sending password reset email:', error.message);
    throw new Error(`Failed to send password reset email: ${error.message}`);
  }
};

/**
 * Send welcome email after verification
 */
export const sendWelcomeEmail = async (email, userName) => {
  try {
    const transport = initializeTransporter();

    const mailOptions = {
      from: `Estate Luxe Glow <${process.env.EMAIL_USER || 'noreply@estateluxeglow.com'}>`,
      to: email,
      subject: 'Welcome to Estate Luxe Glow!',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #2a1f1a 0%, #8b2e1a 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
              .features { list-style: none; padding: 0; }
              .features li { padding: 10px 0; border-bottom: 1px solid #e0e0e0; }
              .features li:before { content: "✓ "; color: #8b2e1a; font-weight: bold; margin-right: 10px; }
              .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Estate Luxe Glow</h1>
                <p>Welcome!</p>
              </div>
              <div class="content">
                <h2>Welcome to Estate Luxe Glow, ${userName}!</h2>
                <p>Your email has been verified and your account is now active. You can now access all features of Estate Luxe Glow.</p>
                
                <h3>Getting Started:</h3>
                <ul class="features">
                  <li>Browse available properties</li>
                  <li>Create your property preferences</li>
                  <li>Schedule site visits</li>
                  <li>Track your inquiries</li>
                  <li>Manage your bookings</li>
                </ul>
                
                <p>If you have any questions or need assistance, please contact our support team.</p>
              </div>
              <div class="footer">
                <p>&copy; 2026 Estate Luxe Glow. All rights reserved.</p>
              </div>
            </div>
          </body>
        </html>
      `,
    };

    const info = await transport.sendMail(mailOptions);
    console.log('✅ Welcome email sent:', info.response);
    return info;
  } catch (error) {
    console.error('❌ Error sending welcome email:', error.message);
    throw new Error(`Failed to send welcome email: ${error.message}`);
  }
};

/**
 * Test email configuration
 */
export const testEmailConfiguration = async () => {
  try {
    const transport = initializeTransporter();
    await transport.verify();
    console.log('✅ Email service is properly configured and ready to send emails');
    return true;
  } catch (error) {
    console.error('❌ Email configuration error:', error.message);
    return false;
  }
};
