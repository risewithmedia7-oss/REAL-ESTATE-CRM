import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    // Company & Organization
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },

    // Basic Information
    firstName: {
      type: String,
      required: true,
      index: true,
    },
    lastName: {
      type: String,
      required: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      index: true,
    },
    phone: {
      type: String,
      required: true,
      index: true,
    },
    alternatePhone: String,

    // Contact Type
    contactType: {
      type: String,
      enum: ['Buyer', 'Seller', 'Investor', 'Tenant', 'Agent', 'Other'],
      default: 'Buyer',
      index: true,
    },

    // Address & Location
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    preferredLocation: [String],

    // Contact Details
    company: String,
    designation: String,
    budget: Number,
    propertyType: [String], // Buyer preferences

    // Lead Source & Tracking
    source: {
      type: String,
      enum: ['Website', 'Phone', 'Email', 'Walk-in', 'Referral', 'Social Media', 'Advertisement', 'Other'],
      default: 'Other',
      index: true,
    },

    // Status & Engagement
    status: {
      type: String,
      enum: ['New', 'Active', 'Inactive', 'Converted', 'Lost'],
      default: 'New',
      index: true,
    },
    engagementLevel: {
      type: String,
      enum: ['Cold', 'Warm', 'Hot'],
      default: 'Cold',
      index: true,
    },

    // Linked Deals & Bookings
    deals: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Deal',
      },
    ],
    bookings: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
      },
    ],
    siteVisits: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SiteVisit',
      },
    ],

    // Lead Scoring
    leadScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    // Interaction Tracking
    lastInteractionAt: Date,
    lastInteractionType: String, // call, email, visit, etc
    nextFollowUpDate: Date,
    reminderSent: {
      type: Boolean,
      default: false,
    },

    // Notes & Communication
    notes: String,
    tags: [String],
    communicationPreference: {
      type: String,
      enum: ['Email', 'Phone', 'SMS', 'WhatsApp'],
      default: 'Email',
    },

    // Additional Info
    requestedFeatures: [String], // Amenities, modern, garden, etc
    socialMediaLinkedIn: String,
    socialMediaFacebook: String,
    socialMediaTwitter: String,

    // Custom Fields
    customFields: mongoose.Schema.Types.Mixed,

    // Multi-tenant index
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
contactSchema.index({ companyId: 1, email: 1 }, { unique: true });
contactSchema.index({ companyId: 1, phone: 1 });
contactSchema.index({ companyId: 1, status: 1 });
contactSchema.index({ companyId: 1, contactType: 1 });
contactSchema.index({ companyId: 1, source: 1 });
contactSchema.index({ companyId: 1, lastInteractionAt: -1 });

// Virtual for full name
contactSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for days since last interaction
contactSchema.virtual('daysSinceInteraction').get(function () {
  if (this.lastInteractionAt) {
    return Math.floor((Date.now() - this.lastInteractionAt) / (1000 * 60 * 60 * 24));
  }
  return null;
});

// Method to update engagement level
contactSchema.methods.updateEngagementLevel = function () {
  if (this.leadScore === 0 || !this.lastInteractionAt) {
    this.engagementLevel = 'Cold';
  } else {
    const daysSinceInteraction = Math.floor(
      (Date.now() - this.lastInteractionAt) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceInteraction < 3) {
      this.engagementLevel = 'Hot';
    } else if (daysSinceInteraction < 14) {
      this.engagementLevel = 'Warm';
    } else {
      this.engagementLevel = 'Cold';
    }
  }
  return this.engagementLevel;
};

export default mongoose.model('Contact', contactSchema);
