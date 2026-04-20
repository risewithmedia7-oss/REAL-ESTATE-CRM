import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false, // System actions may not have a user
    },
    userEmail: String, // Denormalized for quick access
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: false,
    },
    action: {
      type: String,
      enum: [
        'LOGIN',
        'LOGOUT',
        'SIGNUP',
        'EMAIL_VERIFIED',
        'PASSWORD_CHANGED',
        'PASSWORD_RESET',
        'ACCOUNT_LOCKED',
        'CREATE',
        'READ',
        'UPDATE',
        'DELETE',
        'EXPORT',
        'IMPORT',
        'FILTER',
        'SEARCH',
        'DOWNLOAD',
        'UPLOAD',
      ],
      required: true,
      index: true,
    },
    entity: {
      type: String,
      enum: [
        'User',
        'Admin',
        'Company',
        'Property',
        'Booking',
        'Deal',
        'Contact',
        'Commission',
        'Task',
        'SiteVisit',
        'AutomationRule',
        'System',
      ],
      required: true,
      index: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
    },
    entityName: String, // Human-readable name of entity
    changes: {
      before: mongoose.Schema.Types.Mixed, // Old values
      after: mongoose.Schema.Types.Mixed, // New values
    },
    description: String, // Human-readable description
    ipAddress: String,
    userAgent: String,
    status: {
      type: String,
      enum: ['success', 'failure', 'warning'],
      default: 'success',
    },
    statusCode: Number, // HTTP status code
    errorMessage: String, // If status is failure
    metadata: {
      method: String, // HTTP method
      endpoint: String, // API endpoint called
      duration: Number, // Request duration in ms
      requestSize: Number, // Request payload size
      responseSize: Number, // Response payload size
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'low',
    },
    tags: [String], // Custom tags for filtering
    relatedLogs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'AuditLog',
      },
    ],
  },
  {
    timestamps: true,
    indexes: [
      { userId: 1, createdAt: -1 },
      { companyId: 1, createdAt: -1 },
      { action: 1, createdAt: -1 },
      { entity: 1, entityId: 1, createdAt: -1 },
      { createdAt: -1 }, // For time-range queries
      { status: 1, createdAt: -1 },
    ],
  }
);

// Text index for searching descriptions
auditLogSchema.index({ description: 'text', userEmail: 'text' });

// Auto TTL for compliance: Keep logs for 1 year (31536000 seconds)
auditLogSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 31536000 } // Auto-delete after 1 year
);

/**
 * Create audit log entry
 */
auditLogSchema.statics.createLog = async function (auditData) {
  try {
    const log = new this(auditData);
    await log.save();
    return log;
  } catch (error) {
    console.error('Error creating audit log:', error);
    // Don't throw - don't let logging failures break application
  }
};

/**
 * Get logs for user within date range
 */
auditLogSchema.statics.getUserLogs = function (userId, startDate, endDate, limit = 100) {
  return this.find({
    userId,
    createdAt: {
      $gte: startDate,
      $lt: endDate,
    },
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

/**
 * Get logs for company/entity
 */
auditLogSchema.statics.getEntityLogs = function (entity, entityId, limit = 100) {
  return this.find({
    entity,
    entityId,
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

/**
 * Search logs
 */
auditLogSchema.statics.searchLogs = function (searchTerm, companyId, limit = 100) {
  return this.find(
    {
      $text: { $search: searchTerm },
      ...(companyId && { companyId }),
    },
    {
      score: { $meta: 'textScore' },
    }
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit)
    .lean();
};

/**
 * Get high severity logs
 */
auditLogSchema.statics.getHighSeverityLogs = function (companyId, hoursBack = 24) {
  const cutoffTime = new Date(Date.now() - hoursBack * 60 * 60 * 1000);
  return this.find({
    severity: { $in: ['high', 'critical'] },
    createdAt: { $gte: cutoffTime },
    ...(companyId && { companyId }),
  })
    .sort({ createdAt: -1 })
    .lean();
};

/**
 * Get audit summary stats
 */
auditLogSchema.statics.getStats = async function (companyId, days = 30) {
  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const stats = await this.aggregate([
    {
      $match: {
        createdAt: { $gte: cutoffDate },
        ...(companyId && { companyId }),
      },
    },
    {
      $facet: {
        byAction: [
          { $group: { _id: '$action', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ],
        byEntity: [
          { $group: { _id: '$entity', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ],
        byStatus: [
          { $group: { _id: '$status', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ],
        bySeverity: [
          { $group: { _id: '$severity', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ],
        totalLogs: [{ $count: 'count' }],
        failureRate: [
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              failures: {
                $sum: {
                  $cond: [{ $eq: ['$status', 'failure'] }, 1, 0],
                },
              },
            },
          },
          {
            $project: {
              failureRate: {
                $multiply: [
                  { $divide: ['$failures', '$total'] },
                  100,
                ],
              },
            },
          },
        ],
      },
    },
  ]);

  return stats[0];
};

export default mongoose.model('AuditLog', auditLogSchema);
