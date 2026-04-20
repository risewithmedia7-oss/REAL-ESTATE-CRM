import mongoose from 'mongoose';

const commissionSchema = new mongoose.Schema(
  {
    // Company & Organization
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },

    // Deal & Employee
    dealId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Deal',
      required: true,
      index: true,
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Property & Contact
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
    },
    contactId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
    },

    // Commission Calculation
    dealValue: {
      type: Number,
      required: true,
    },
    commissionPercentage: {
      type: Number,
      required: true,
      default: 5,
    },
    commissionAmount: {
      type: Number,
      required: true,
    },

    // Commission Breakdown
    baseCommission: Number, // Percentage based
    bonusCommission: Number, // Extra bonus if any
    deductions: Number, // Any deductions
    netCommission: Number, // Final amount

    // Status
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Paid', 'On Hold', 'Disputed'],
      default: 'Pending',
      index: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Admin who approved
    },

    // Payment Information
    paymentMethod: {
      type: String,
      enum: ['Bank Transfer', 'Check', 'Cash', 'PayPal', 'Other'],
    },
    paymentDate: Date,
    paymentReference: String,
    bankDetails: {
      accountHolder: String,
      accountNumber: String,
      bankName: String,
      ifscCode: String,
    },

    // Timing
    earnedDate: Date, // When commission was earned (deal closed)
    approvalDate: Date,

    // Documentation
    invoiceNumber: String,
    invoiceUrl: String,
    notes: String,
    comments: String,

    // Split Commission (if multiple employees)
    splitWith: [
      {
        employeeId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        percentage: Number,
        amount: Number,
        status: {
          type: String,
          enum: ['Pending', 'Approved', 'Paid'],
          default: 'Pending',
        },
      },
    ],

    // Dispute Info
    disputeReason: String,
    disputedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    disputeDate: Date,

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
commissionSchema.index({ companyId: 1, employeeId: 1 });
commissionSchema.index({ companyId: 1, dealId: 1 });
commissionSchema.index({ companyId: 1, status: 1 });
commissionSchema.index({ companyId: 1, paymentDate: -1 });
commissionSchema.index({ companyId: 1, createdAt: -1 });

// Virtual for days pending
commissionSchema.virtual('daysPending').get(function () {
  if (this.status === 'Pending' || this.status === 'On Hold') {
    return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
  }
  return null;
});

// Virtual for total earned
commissionSchema.virtual('totalEarned').get(function () {
  return (this.baseCommission || 0) + (this.bonusCommission || 0) - (this.deductions || 0);
});

// Method to calculate commission
commissionSchema.methods.calculateCommission = function () {
  // Base commission
  this.baseCommission = (this.dealValue * this.commissionPercentage) / 100;

  // Calculate net (after deductions and bonuses)
  this.netCommission =
    (this.baseCommission || 0) + (this.bonusCommission || 0) - (this.deductions || 0);

  // Final commission amount
  this.commissionAmount = this.netCommission;

  return this.save();
};

// Method to approve commission
commissionSchema.methods.approve = async function (approvedBy) {
  this.status = 'Approved';
  this.approvedBy = approvedBy;
  this.approvalDate = new Date();
  return this.save();
};

// Method to mark as paid
commissionSchema.methods.markAsPaid = async function (paymentDetails) {
  this.status = 'Paid';
  this.paymentDate = new Date();
  if (paymentDetails) {
    this.paymentMethod = paymentDetails.method;
    this.paymentReference = paymentDetails.reference;
    if (paymentDetails.bankDetails) {
      this.bankDetails = paymentDetails.bankDetails;
    }
  }
  return this.save();
};

// Method to dispute commission
commissionSchema.methods.dispute = async function (reason, disputedBy) {
  this.status = 'Disputed';
  this.disputeReason = reason;
  this.disputedBy = disputedBy;
  this.disputeDate = new Date();
  return this.save();
};

export default mongoose.model('Commission', commissionSchema);
