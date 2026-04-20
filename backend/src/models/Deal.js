import mongoose from 'mongoose';
import { DEAL_PIPELINE_STAGES } from '../constants/saas.js';

const dealSchema = new mongoose.Schema(
  {
    // Company & Organization
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },

    // Lead/Deal Information
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
    },
    dealName: {
      type: String,
      required: true,
    },
    dealValue: {
      type: Number,
      required: true,
      index: true,
    },

    // Property & Contact
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    contactId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
      required: true,
      index: true,
    },

    // Pipeline & Stages
    dealStage: {
      type: String,
      enum: DEAL_PIPELINE_STAGES,
      default: 'New',
      index: true,
    },

    // Deal Progress
    dealStatus: {
      type: String,
      enum: ['Active', 'Won', 'Lost', 'On Hold'],
      default: 'Active',
      index: true,
    },
    lostReason: String,
    totalValue: Number,

    // Assignment & Ownership
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Dates
    expectedClosingDate: Date,
    closedDate: Date,
    lastInteractionAt: Date,

    // Commission
    commission: {
      type: Number,
      default: 0,
    },
    commissionPercentage: {
      type: Number,
      default: 5,
    },

    // Lead Scoring & Priority
    leadScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
      index: true,
    },

    // Additional Info
    notes: String,
    tags: [String],
    customFields: mongoose.Schema.Types.Mixed,

    // Tracking
    createdFrom: {
      type: String,
      enum: ['Booking', 'Manual', 'Import'],
      default: 'Manual',
    },
    source: {
      type: String,
      enum: ['Website', 'Phone', 'Email', 'Walk-in', 'Referral', 'Other'],
      default: 'Other',
      index: true,
    },

    // History
    stageHistory: [
      {
        stage: String,
        changedAt: Date,
        changedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      },
    ],

    // Multi-tenant indexes
    _tenantIndex: {
      type: String,
      default: function () {
        return `${this.companyId}:${this._id}`;
      },
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for multi-tenant queries
dealSchema.index({ companyId: 1, dealStage: 1 });
dealSchema.index({ companyId: 1, dealStatus: 1 });
dealSchema.index({ companyId: 1, assignedTo: 1 });
dealSchema.index({ companyId: 1, priority: 1 });
dealSchema.index({ companyId: 1, source: 1 });
dealSchema.index({ companyId: 1, createdAt: -1 });

// Virtual for days in stage
dealSchema.virtual('daysInStage').get(function () {
  if (this.stageHistory && this.stageHistory.length > 0) {
    const lastStageChange = this.stageHistory[this.stageHistory.length - 1].changedAt;
    return Math.floor((Date.now() - lastStageChange) / (1000 * 60 * 60 * 24));
  }
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Virtual for days until closing
dealSchema.virtual('daysUntilClosing').get(function () {
  if (this.expectedClosingDate) {
    return Math.floor((this.expectedClosingDate - Date.now()) / (1000 * 60 * 60 * 24));
  }
  return null;
});

// Method to update stage
dealSchema.methods.updateStage = async function (newStage, userId) {
  this.dealStage = newStage;
  this.lastInteractionAt = new Date();

  // Add to history
  if (!this.stageHistory) {
    this.stageHistory = [];
  }
  this.stageHistory.push({
    stage: newStage,
    changedAt: new Date(),
    changedBy: userId,
  });

  // Auto-mark as won if stage is closed and status is still active
  if (newStage === 'Closed' && this.dealStatus === 'Active') {
    this.dealStatus = 'Won';
    this.closedDate = new Date();
  }

  return this.save();
};

// Method to calculate lead score
dealSchema.methods.calculateLeadScore = function () {
  let score = 0;

  // Deal value impact (max 40 points)
  if (this.dealValue > 500000) score += 40;
  else if (this.dealValue > 300000) score += 30;
  else if (this.dealValue > 100000) score += 20;
  else score += 10;

  // Stage impact (max 30 points)
  const stageScore = {
    Visit: 30,
    Negotiation: 25,
    Contacted: 15,
    New: 0,
    Closed: 0,
  };
  score += stageScore[this.dealStage] || 0;

  // Priority impact (max 20 points)
  const priorityScore = {
    Urgent: 20,
    High: 15,
    Medium: 10,
    Low: 5,
  };
  score += priorityScore[this.priority] || 0;

  // Recent interaction (max 10 points)
  if (this.lastInteractionAt) {
    const daysAgo = Math.floor((Date.now() - this.lastInteractionAt) / (1000 * 60 * 60 * 24));
    if (daysAgo < 1) score += 10;
    else if (daysAgo < 3) score += 7;
    else if (daysAgo < 7) score += 5;
  }

  this.leadScore = Math.min(score, 100);
  return this.leadScore;
};

export default mongoose.model('Deal', dealSchema);
