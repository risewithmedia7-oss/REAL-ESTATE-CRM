import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    city: String,
    preferences: {
      propertyType: [String],
      priceRange: {
        min: Number,
        max: Number,
      },
      bedrooms: Number,
      bathrooms: Number,
    },
    inquiries: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
      },
    ],
    role: {
      type: String,
      enum: ['client', 'employee', 'seller'],
      default: 'client',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: false, // Optional for public users, required for employees
      index: true,
    },
    sellerProfile: {
      companyName: String,
      taxId: String,
      payoutPreference: {
        type: String,
        enum: ['Bank Transfer', 'Check', 'Cash', 'Other'],
        default: 'Bank Transfer',
      },
    },
  },
  { timestamps: true }
);

// Indexes for multi-tenancy and performance
userSchema.index({ companyId: 1, email: 1 }, { unique: true });
userSchema.index({ companyId: 1, role: 1 });
userSchema.index({ companyId: 1, isActive: 1 });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcryptjs.genSalt(10);
    this.password = await bcryptjs.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (password) {
  return await bcryptjs.compare(password, this.password);
};

// Check if account is locked
userSchema.methods.isLocked = function () {
  return this.lockUntil && new Date() < this.lockUntil;
};

// Lock account for 30 minutes after failed login attempts
userSchema.methods.incLoginAttempts = async function () {
  // Reset attempts if lock time has expired
  if (this.lockUntil && new Date() > this.lockUntil) {
    return this.updateOne({
      $set: { loginAttempts: 1, lockUntil: null },
    });
  }

  // Increment attempts
  const updates = { $inc: { loginAttempts: 1 } };

  // Lock account if exceeded max attempts (5)
  const MAX_LOGIN_ATTEMPTS = 5;
  if (this.loginAttempts + 1 >= MAX_LOGIN_ATTEMPTS) {
    updates.$set = { lockUntil: new Date(Date.now() + 30 * 60 * 1000) }; // 30 minutes
  }

  return this.updateOne(updates);
};

// Reset login attempts on successful login
userSchema.methods.resetLoginAttempts = async function () {
  return this.updateOne({
    $set: { loginAttempts: 0, lockUntil: null, lastLogin: new Date() },
  });
};

export default mongoose.model('User', userSchema);
