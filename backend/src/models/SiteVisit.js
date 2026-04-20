import mongoose from 'mongoose';

const siteVisitSchema = new mongoose.Schema(
  {
    // Company & Organization
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },

    // Visit Information
    visitTitle: {
      type: String,
      required: true,
    },

    // Related Data
    dealId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Deal',
      required: true,
      index: true,
    },
    contactId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
      required: true,
      index: true,
    },
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },

    // Scheduled Visit Details
    visitDate: {
      type: Date,
      required: true,
      index: true,
    },
    visitTime: String,
    duration: {
      type: Number,
      default: 60, // minutes
    },
    location: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
    },

    // Attendees
    assignedEmployee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    contactAttendees: [
      {
        name: String,
        phone: String,
        email: String,
      },
    ],

    // Visit Status
    status: {
      type: String,
      enum: ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled', 'No-Show'],
      default: 'Scheduled',
      index: true,
    },

    // Visit Feedback (after completion)
    feedback: {
      clientInterest: {
        type: String,
        enum: ['Very High', 'High', 'Medium', 'Low', 'Not Interested'],
      },
      clientFeedback: String,
      propertyCondition: String,
      notes: String,
      nextSteps: String,
    },

    // Visit Outcome
    outcome: {
      type: String,
      enum: ['Interested', 'Not Interested', 'Need Time', 'Follow-up Required'],
    },

    // Media & Attachments
    photos: [String], // URLs to photos
    videos: [String], // URLs to videos
    documents: [String], // URLs to documents

    // Scheduling
    reminderSent: {
      type: Boolean,
      default: false,
    },
    reminderSentAt: Date,
    actualCompletionTime: Date,

    // Notes
    preVisitNotes: String,
    postVisitNotes: String,
    emergencyContact: String,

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
siteVisitSchema.index({ companyId: 1, visitDate: 1 });
siteVisitSchema.index({ companyId: 1, status: 1 });
siteVisitSchema.index({ companyId: 1, assignedEmployee: 1 });
siteVisitSchema.index({ companyId: 1, dealId: 1 });
siteVisitSchema.index({ companyId: 1, propertyId: 1 });

// Virtual for days until visit
siteVisitSchema.virtual('daysUntilVisit').get(function () {
  if (this.status === 'Scheduled') {
    return Math.floor((this.visitDate - Date.now()) / (1000 * 60 * 60 * 24));
  }
  return null;
});

// Virtual for visit duration until now
siteVisitSchema.virtual('visitDurationMinutes').get(function () {
  if (this.actualCompletionTime) {
    return Math.floor((this.actualCompletionTime - this.visitDate) / (1000 * 60));
  }
  return null;
});

// Method to mark as completed
siteVisitSchema.methods.markAsCompleted = async function (feedback) {
  this.status = 'Completed';
  this.actualCompletionTime = new Date();
  if (feedback) {
    this.feedback = feedback;
  }
  return this.save();
};

// Method to send reminder
siteVisitSchema.methods.sendReminder = async function () {
  this.reminderSent = true;
  this.reminderSentAt = new Date();
  return this.save();
};

export default mongoose.model('SiteVisit', siteVisitSchema);
