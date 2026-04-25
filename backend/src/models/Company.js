import mongoose from 'mongoose';
import { buildPlanLimit, DEFAULT_COMPANY_USAGE } from '../constants/saas.js';

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    phone: String,
    website: String,
    logo: String,
    address: String,
    city: String,
    state: String,
    zipCode: String,
    plan: {
      type: String,
      enum: ['free', 'pro', 'enterprise'],
      default: 'free',
    },
    planLimit: {
      properties: { type: Number, default: buildPlanLimit('free').properties },
      employees: { type: Number, default: buildPlanLimit('free').employees },
      sellers: { type: Number, default: buildPlanLimit('free').sellers },
      activeBookings: { type: Number, default: buildPlanLimit('free').activeBookings },
      contacts: { type: Number, default: buildPlanLimit('free').contacts },
      deals: { type: Number, default: buildPlanLimit('free').deals },
    },
    usageSnapshot: {
      properties: { type: Number, default: DEFAULT_COMPANY_USAGE.properties },
      employees: { type: Number, default: DEFAULT_COMPANY_USAGE.employees },
      sellers: { type: Number, default: DEFAULT_COMPANY_USAGE.sellers },
      activeBookings: { type: Number, default: DEFAULT_COMPANY_USAGE.activeBookings },
      contacts: { type: Number, default: DEFAULT_COMPANY_USAGE.contacts },
      deals: { type: Number, default: DEFAULT_COMPANY_USAGE.deals },
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    isActive: {
      type: Boolean,
      default: false,
    },
    stripeCustomerId: String, // For subscription management
    subscriptionStatus: {
      type: String,
      enum: ['active', 'canceled', 'past_due'],
      default: 'active',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin', // Super admin who created this company
    },
  },
  { timestamps: true }
);

companySchema.pre('validate', function (next) {
  this.planLimit = buildPlanLimit(this.plan, this.planLimit || {});
  next();
});

// Index for faster queries
companySchema.index({ email: 1 });
companySchema.index({ isActive: 1 });
companySchema.index({ createdAt: -1 });

export default mongoose.model('Company', companySchema);
