import mongoose from 'mongoose';

const automationRuleSchema = new mongoose.Schema(
  {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: String,
    trigger: {
      type: String,
      enum: ['new_lead', 'status_change', 'inactivity', 'lead_score'],
      required: true,
    },
    triggerValue: {
      // For status_change: which status
      // For inactivity: days inactive
      // For lead_score: minimum score threshold
      type: String,
    },
    condition: {
      // Optional: 'all' or 'any'
      type: String,
      default: 'all',
    },
    action: {
      type: String,
      enum: ['assign', 'notify', 'update_status', 'send_reminder'],
      required: true,
    },
    actionValue: {
      // For assign: employeeId
      // For notify: message
      // For update_status: new status
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    executionCount: {
      type: Number,
      default: 0,
    },
    lastExecuted: Date,
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true, // ✅ CRITICAL: Must enforce company ownership
      index: true,   // ✅ Index for fast filtering
    },
  },
  { timestamps: true }
);

export default mongoose.model('AutomationRule', automationRuleSchema);
