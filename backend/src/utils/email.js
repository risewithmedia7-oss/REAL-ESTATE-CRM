import nodemailer from 'nodemailer';

const createTransporter = () => {
  // If we have SMTP settings in env, use them
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  // Fallback to console logging in development
  return {
    sendMail: async (mailOptions) => {
      console.log('-----------------------------------------');
      console.log('📧 EMAIL SIMULATION (Development Mode)');
      console.log('TO:', mailOptions.to);
      console.log('SUBJECT:', mailOptions.subject);
      console.log('BODY:', mailOptions.text);
      console.log('HTML:', mailOptions.html);
      console.log('-----------------------------------------');
      return { messageId: 'simulated-id' };
    }
  };
};

const transporter = createTransporter();

export const sendEmail = async ({ to, subject, text, html }) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || '"Estate Luxe Glow" <no-reply@estateluxeglow.com>',
    to,
    subject,
    text,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return info;
  } catch (error) {
    console.error('❌ Error sending email:', error);
    throw new Error('Email delivery failed');
  }
};

export const sendVerificationEmail = async (email, name, token) => {
  const url = `${process.env.FRONTEND_URL || 'http://localhost:8080'}/verify-email?token=${token}`;
  
  await sendEmail({
    to: email,
    subject: 'Verify your Estate Luxe Glow account',
    text: `Hello ${name}, please verify your email by clicking: ${url}`,
    html: `
      <div style="font-family: sans-serif; padding: 20px; color: #333;">
        <h2>Welcome to Estate Luxe Glow, ${name}!</h2>
        <p>Please verify your email address to activate your account.</p>
        <a href="${url}" style="background: #1a1a1a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0;">Verify Email</a>
        <p>Or copy this link: ${url}</p>
      </div>
    `,
  });
};

export const sendPasswordResetEmail = async (email, name, token) => {
  const url = `${process.env.FRONTEND_URL || 'http://localhost:8080'}/reset-password?token=${token}`;
  
  await sendEmail({
    to: email,
    subject: 'Reset your password',
    text: `Hello ${name}, you requested a password reset. Click here: ${url}`,
    html: `
      <div style="font-family: sans-serif; padding: 20px; color: #333;">
        <h2>Password Reset</h2>
        <p>Click the button below to reset your password. This link expires in 1 hour.</p>
        <a href="${url}" style="background: #1a1a1a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0;">Reset Password</a>
        <p>If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });
};
