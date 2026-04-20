import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
    },
    propertyTitle: String,
    propertyPhone: String,
    userName: {
      type: String,
      required: true,
    },
    userEmail: String,
    userPhone: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    timeSlot: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    notes: String,
    calledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    calledAt: Date,
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    nextFollowUpDate: Date,
    reminderSent: {
      type: Boolean,
      default: false,
    },
    score: {
      type: Number,
      default: 0,
    },
    priority: {
      type: String,
      enum: ['Hot', 'Warm', 'Cold'],
      default: 'Cold',
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      default: null,
    },
  },
  { timestamps: true }
);

// Indexes for multi-tenancy and performance
bookingSchema.index({ companyId: 1, status: 1 });
bookingSchema.index({ companyId: 1, assignedTo: 1 });
bookingSchema.index({ companyId: 1, date: 1 });
bookingSchema.index({ companyId: 1, createdAt: -1 });

export default mongoose.model('Booking', bookingSchema);
