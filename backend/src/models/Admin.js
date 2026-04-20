import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';

const adminSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    name: String,
    role: {
      type: String,
      enum: ['superadmin', 'admin'],
      default: 'admin',
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: false, // Optional: only for company admins, not superadmins
    },
    failedLoginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Account lockout tracking for security
// Indexes for multi-tenancy and performance
adminSchema.index({ companyId: 1, role: 1 });
adminSchema.index({ companyId: 1, email: 1 }, { unique: true }); // Per-company email uniqueness
adminSchema.index({ email: 1 });

// Hash password before saving
adminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcryptjs.genSalt(10);
    this.password = await bcryptjs.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
adminSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcryptjs.compare(enteredPassword, this.password);
};

// Method to check if account is locked
adminSchema.methods.isLocked = function () {
  return this.lockUntil && this.lockUntil > Date.now();
};

// Method to increment failed login attempts
adminSchema.methods.incLoginAttempts = async function () {
  // Reset attempts if lock has expired
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $set: { failedLoginAttempts: 1, lockUntil: null }
    });
  }

  // Increment attempts and lock if max reached (5 attempts)
  const updates = { $inc: { failedLoginAttempts: 1 } };
  
  if (this.failedLoginAttempts + 1 >= 5) {
    // Lock for 30 minutes
    const lockTime = new Date(Date.now() + 30 * 60 * 1000);
    updates.$set = { lockUntil: lockTime };
  }

  return this.updateOne(updates);
};

// Method to reset login attempts after successful login
adminSchema.methods.resetLoginAttempts = async function () {
  return this.updateOne({
    $set: { failedLoginAttempts: 0, lockUntil: null }
  });
};

export default mongoose.model('Admin', adminSchema);
