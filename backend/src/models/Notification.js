import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: false,
    },
    type: {
      type: String,
      enum: [
        'contact_created',
        'contact_updated',
        'contact_deleted',
        'deal_created',
        'deal_updated',
        'deal_status_changed',
        'deal_deleted',
        'commission_approved',
        'commission_paid',
        'commission_disputed',
        'visit_scheduled',
        'visit_completed',
        'visit_cancelled',
        'task_created',
        'task_assigned',
        'task_completed',
        'property_added',
        'booking',
        'booking_created',
        'booking_confirmed',
        'booking_cancelled',
        'deal',
        'contact',
        'task',
        'commission',
        'system',
        'user_login',
        'account_locked',
        'password_reset',
        'email_verified',
        'system_alert',
        'admin_message',
      ],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    description: String,
    
    // Reference to related entity
    relatedEntity: {
      type: String, // 'Contact', 'Deal', 'Commission', etc.
      required: false,
    },
    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
    },
    
    // Notification details
    data: {
      userId: mongoose.Schema.Types.ObjectId,
      userName: String,
      userEmail: String,
      oldValue: mongoose.Schema.Types.Mixed,
      newValue: mongoose.Schema.Types.Mixed,
      metadata: Object,
    },
    
    // Status
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
      default: null,
    },
    
    // Actions
    actionUrl: String, // Frontend route to related resource
    actions: [
      {
        label: String,
        url: String,
        type: String, // 'primary', 'secondary', 'danger'
      },
    ],
    
    // Priority
    priority: {
      type: String,
      enum: ['low', 'normal', 'high', 'critical'],
      default: 'normal',
      index: true,
    },
    
    // Persistence flags
    isPersistent: {
      type: Boolean,
      default: true,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      index: { expireAfterSeconds: 0 }, // Auto-TTL
    },
  },
  {
    timestamps: true,
    indexes: [
      { userId: 1, isRead: 1, createdAt: -1 },
      { userId: 1, createdAt: -1 },
      { companyId: 1, createdAt: -1 },
      { type: 1, createdAt: -1 },
      { priority: 1, createdAt: -1 },
    ],
  }
);

/**
 * Create notification
 */
notificationSchema.statics.createNotification = async function (notificationData) {
  try {
    const notification = new this(notificationData);
    await notification.save();
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Mark as read
 */
notificationSchema.methods.markAsRead = async function () {
  this.isRead = true;
  this.readAt = new Date();
  return this.save();
};

/**
 * Mark multiple as read
 */
notificationSchema.statics.markMultipleAsRead = async function (notificationIds, companyId = null, userId = null) {
  const now = new Date();
  const query = {
    _id: { $in: notificationIds },
    ...(companyId && { companyId }),
    ...(userId && { userId }),
  };

  await this.updateMany(
    query,
    { isRead: true, readAt: now }
  );
};

/**
 * Get unread count for user
 */
notificationSchema.statics.getUnreadCount = async function (userId, companyId = null) {
  return await this.countDocuments({
    userId,
    ...(companyId && { companyId }),
    isRead: false,
  });
};

/**
 * Get paginated notifications
 */
notificationSchema.statics.getUserNotifications = async function (userId, options = {}) {
  const {
    limit = 50,
    skip = 0,
    unreadOnly = false,
    sortBy = 'createdAt',
    companyId = null,
  } = options;

  const query = { userId };
  if (companyId) {
    query.companyId = companyId;
  }
  if (unreadOnly) {
    query.isRead = false;
  }

  const notifications = await this.find(query)
    .sort({ [sortBy]: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const total = await this.countDocuments(query);

  return {
    notifications,
    total,
    limit,
    skip,
    pages: Math.ceil(total / limit),
  };
};

/**
 * Delete old notifications
 */
notificationSchema.statics.cleanupOldNotifications = async function (retentionDays = 30) {
  const cutoffDate = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
  const result = await this.deleteMany({
    createdAt: { $lt: cutoffDate },
    isRead: true, // Only delete old read notifications
  });
  return result;
};

/**
 * POST-SAVE HOOK: Emit notification via Socket.io
 */
notificationSchema.post('save', function (doc) {
  if (global.io) {
    const room = `user:${doc.userId}`;
    global.io.to(room).emit('notification', doc);
  }
});

export default mongoose.model('Notification', notificationSchema);
