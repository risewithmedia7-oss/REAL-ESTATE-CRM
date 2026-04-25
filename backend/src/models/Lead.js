import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    // ════════════════════════════════════════════════════════════
    // COMPANY & TENANT
    // ════════════════════════════════════════════════════════════
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },

    // ════════════════════════════════════════════════════════════
    // SOURCE & TRACKING
    // ════════════════════════════════════════════════════════════
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      index: true,
    },

    // Contact who is this lead about
    contactId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
      default: null,
    },

    // Property of interest
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },

    // ════════════════════════════════════════════════════════════
    // LEAD INFORMATION
    // ════════════════════════════════════════════════════════════
    leadName: {
      type: String,
      required: true,
    },
    leadEmail: {
      type: String,
      required: true,
      lowercase: true,
    },
    leadPhone: {
      type: String,
      required: true,
    },
    leadSource: {
      type: String,
      enum: ['Website', 'Phone', 'Email', 'Walk-in', 'Referral', 'Social Media', 'Advertisement', 'Other'],
      default: 'Website',
      index: true,
    },

    // ════════════════════════════════════════════════════════════
    // LEAD PIPELINE & STATUS
    // ════════════════════════════════════════════════════════════
    leadStatus: {
      type: String,
      enum: ['New', 'Active', 'Qualified', 'Disqualified', 'Converted', 'Lost'],
      default: 'New',
      index: true,
    },

    leadStage: {
      type: String,
      enum: ['Initial Interest', 'Contacted', 'Site Visit Scheduled', 'Site Visit Completed', 'Negotiation', 'Deal Created', 'Closed'],
      default: 'Initial Interest',
      index: true,
    },

    // ════════════════════════════════════════════════════════════
    // LEAD SCORING & PRIORITY
    // ════════════════════════════════════════════════════════════
    leadScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
      index: true,
    },

    priority: {
      type: String,
      enum: ['Hot', 'Warm', 'Cold'],
      default: 'Cold',
      index: true,
    },

    // ════════════════════════════════════════════════════════════
    // ASSIGNMENT & OWNERSHIP
    // ════════════════════════════════════════════════════════════
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },

    // ════════════════════════════════════════════════════════════
    // LINKED ENTITIES
    // ════════════════════════════════════════════════════════════
    dealId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Deal',
      default: null,
    },

    siteVisits: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SiteVisit',
      },
    ],

    tasks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Task',
      },
    ],

    // ════════════════════════════════════════════════════════════
    // INTERACTION TRACKING
    // ════════════════════════════════════════════════════════════
    firstContactedAt: Date,
    lastInteractionAt: Date,
    lastInteractionType: String, // call, email, visit, etc
    nextFollowUpDate: Date,
    followUpPending: {
      type: Boolean,
      default: false,
    },

    // ════════════════════════════════════════════════════════════
    // ENGAGEMENT & NOTES
    // ════════════════════════════════════════════════════════════
    engagementLevel: {
      type: String,
      enum: ['Very High', 'High', 'Medium', 'Low', 'None'],
      default: 'None',
    },

    notes: String,
    internalComments: String, // Not visible to client
    tags: [String],

    // ════════════════════════════════════════════════════════════
    // OUTCOME
    // ════════════════════════════════════════════════════════════
    outcome: {
      type: String,
      enum: ['Pending', 'Won', 'Lost', 'Abandoned'],
      default: 'Pending',
      index: true,
    },
    lostReason: String,
    closedDate: Date,

    // ════════════════════════════════════════════════════════════
    // QUALIFICATION DETAILS
    // ════════════════════════════════════════════════════════════
    budget: Number,
    timeline: String, // e.g., "Immediate", "1-3 months", "3-6 months", "6+ months"
    requirements: [String], // Amenities needed
    preferencesNotes: String,

    // ════════════════════════════════════════════════════════════
    // METADATA
    // ════════════════════════════════════════════════════════════
    isQualified: {
      type: Boolean,
      default: false,
    },
    qualifiedAt: Date,
    qualifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    // ════════════════════════════════════════════════════════════
    // CALL LOGS & ACTIVITY TIMELINE
    // ════════════════════════════════════════════════════════════
    callLogs: [
      {
        createdBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Admin',
        },
        createdByName: String, // denormalized for timeline display
        outcome: {
          type: String,
          enum: ['Interested', 'Not Interested', 'Follow Up', 'No Answer', 'Call Back Later'],
          required: true,
        },
        notes: String,
        nextFollowUpDate: Date,
        duration: Number, // minutes
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Activity timeline entries (auto-appended by model methods)
    activityLog: [
      {
        type: {
          type: String,
          enum: ['call', 'note', 'stage_change', 'assignment', 'visit', 'deal_created', 'status_change'],
        },
        description: String,
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
        createdByName: String,
        metadata: mongoose.Schema.Types.Mixed,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// ════════════════════════════════════════════════════════════
// INDEXES
// ════════════════════════════════════════════════════════════

// Multi-tenant queries
leadSchema.index({ companyId: 1, leadStatus: 1 });
leadSchema.index({ companyId: 1, leadStage: 1 });
leadSchema.index({ companyId: 1, assignedTo: 1 });
leadSchema.index({ companyId: 1, propertyId: 1 });
leadSchema.index({ companyId: 1, outcome: 1 });

// Performance indexes
leadSchema.index({ companyId: 1, createdAt: -1 });
leadSchema.index({ companyId: 1, lastInteractionAt: -1 });
leadSchema.index({ companyId: 1, leadScore: -1 });

// Search indexes
leadSchema.index({ companyId: 1, leadEmail: 1 }, { sparse: true });
leadSchema.index({ companyId: 1, leadPhone: 1 }, { sparse: true });

// ════════════════════════════════════════════════════════════
// VIRTUALS
// ════════════════════════════════════════════════════════════

// Days since last interaction
leadSchema.virtual('daysSinceInteraction').get(function () {
  if (this.lastInteractionAt) {
    return Math.floor((Date.now() - this.lastInteractionAt) / (1000 * 60 * 60 * 24));
  }
  return null;
});

// ════════════════════════════════════════════════════════════
// METHODS
// ════════════════════════════════════════════════════════════

/**
 * Update lead stage based on actions
 */
leadSchema.methods.updateStage = function (newStage) {
  if (!['Initial Interest', 'Contacted', 'Site Visit Scheduled', 'Site Visit Completed', 'Negotiation', 'Deal Created', 'Closed'].includes(newStage)) {
    throw new Error('Invalid lead stage');
  }
  this.leadStage = newStage;
  this.lastInteractionAt = new Date();
  return this.save();
};

/**
 * Qualify a lead
 */
leadSchema.methods.qualify = function (qualifiedBy) {
  this.isQualified = true;
  this.qualifiedAt = new Date();
  this.qualifiedBy = qualifiedBy;
  this.leadStatus = 'Qualified';
  return this.save();
};

/**
 * Mark lead as converted to deal
 */
leadSchema.methods.convertToDeal = function (dealId) {
  this.dealId = dealId;
  this.leadStatus = 'Converted';
  this.leadStage = 'Deal Created';
  this.outcome = 'Won';
  this.closedDate = new Date();
  return this.save();
};

/**
 * Mark lead as lost
 */
leadSchema.methods.markAsLost = function (reason) {
  this.outcome = 'Lost';
  this.leadStatus = 'Lost';
  this.lostReason = reason;
  this.closedDate = new Date();
  return this.save();
};

/**
 * Update engagement level based on interactions
 */
leadSchema.methods.updateEngagement = function () {
  const daysSince = this.daysSinceInteraction;

  if (this.leadScore >= 80) {
    this.engagementLevel = 'Very High';
  } else if (this.leadScore >= 60) {
    this.engagementLevel = 'High';
  } else if (this.leadScore >= 40) {
    this.engagementLevel = 'Medium';
  } else if (this.leadScore >= 20) {
    this.engagementLevel = 'Low';
  } else {
    this.engagementLevel = 'None';
  }

  // Recent interaction boosts engagement
  if (daysSince && daysSince <= 3) {
    if (this.engagementLevel === 'Low') this.engagementLevel = 'Medium';
    if (this.engagementLevel === 'None') this.engagementLevel = 'Low';
  }

  return this;
};

/**
 * Record interaction
 */
leadSchema.methods.recordInteraction = function (type, interactionDetails = {}) {
  this.lastInteractionAt = new Date();
  this.lastInteractionType = type;
  if (!this.firstContactedAt) {
    this.firstContactedAt = new Date();
  }

  // Auto-update stage if first contact
  if (this.leadStage === 'Initial Interest') {
    this.leadStage = 'Contacted';
  }

  // Update engagement
  this.updateEngagement();

  return this.save();
};

export default mongoose.model('Lead', leadSchema);
