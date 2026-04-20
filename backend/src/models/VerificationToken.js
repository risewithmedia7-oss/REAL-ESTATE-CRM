import mongoose from 'mongoose';
import crypto from 'crypto';

const verificationTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: false,
    },
    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['email_verification', 'email_change'],
      default: 'email_verification',
    },
    purpose: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 }, // Auto-delete after expiration
    },
    used: {
      type: Boolean,
      default: false,
    },
    usedAt: {
      type: Date,
      default: null,
    },
    ipAddress: String,
    userAgent: String,
  },
  { timestamps: true }
);

// Hash token before saving
verificationTokenSchema.pre('save', async function (next) {
  if (!this.isModified('token')) return next();

  try {
    const hash = crypto.createHash('sha256').update(this.token).digest('hex');
    this.tokenHash = hash;
    next();
  } catch (error) {
    next(error);
  }
});

// Static method to generate verification token
verificationTokenSchema.statics.generateToken = function () {
  return crypto.randomBytes(32).toString('hex');
};

// Instance method to verify token
verificationTokenSchema.methods.isExpired = function () {
  return new Date() > this.expiresAt;
};

// Instance method to mark as used
verificationTokenSchema.methods.markAsUsed = function () {
  this.used = true;
  this.usedAt = new Date();
  return this.save();
};

export default mongoose.model('VerificationToken', verificationTokenSchema);
