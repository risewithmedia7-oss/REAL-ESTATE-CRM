import Notification from '../models/Notification.js';

/**
 * Get user notifications (paginated)
 */
export const getUserNotifications = async (req, res) => {
  try {
    const { limit = 50, skip = 0, unreadOnly = false } = req.query;
    const userId = req.user.id;
    const companyId = req.companyId || req.user.companyId || null;

    const result = await Notification.getUserNotifications(userId, {
      limit: Math.min(parseInt(limit) || 50, 500),
      skip: Math.max(0, parseInt(skip) || 0),
      unreadOnly: unreadOnly === 'true',
      companyId,
    });

    res.status(200).json({
      success: true,
      data: result.notifications,
      pagination: {
        total: result.total,
        limit: result.limit,
        skip: result.skip,
        pages: result.pages,
      },
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
      error: error.message,
    });
  }
};

/**
 * Get single notification
 */
export const getNotificationById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const companyId = req.companyId || req.user.companyId || null;

    const notification = await Notification.findOne({
      _id: id,
      userId,
      ...(companyId && { companyId }),
    }).lean();
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
    }

    res.status(200).json({
      success: true,
      data: notification,
    });
  } catch (error) {
    console.error('Error fetching notification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notification',
      error: error.message,
    });
  }
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const companyId = req.companyId || req.user.companyId || null;

    const notification = await Notification.findOne({
      _id: id,
      userId,
      ...(companyId && { companyId }),
    });
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
    }

    await notification.markAsRead();

    res.status(200).json({
      success: true,
      data: notification,
      message: 'Notification marked as read',
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark notification as read',
      error: error.message,
    });
  }
};

/**
 * Mark multiple notifications as read
 */
export const markMultipleNotificationsAsRead = async (req, res) => {
  try {
    const { notificationIds } = req.body;
    const userId = req.user.id;
    const companyId = req.companyId || req.user.companyId || null;

    if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'notificationIds array is required',
      });
    }

    // Verify all notifications belong to user
    const notifications = await Notification.find({
      _id: { $in: notificationIds },
      userId,
      ...(companyId && { companyId }),
    });

    if (notifications.length !== notificationIds.length) {
      return res.status(403).json({
        success: false,
        message: 'Some notifications do not belong to you',
      });
    }

    await Notification.markMultipleAsRead(notificationIds, companyId, userId);

    const unreadCount = await Notification.getUnreadCount(userId, companyId);

    res.status(200).json({
      success: true,
      message: 'Notifications marked as read',
      unreadCount,
    });
  } catch (error) {
    console.error('Error marking multiple notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark notifications as read',
      error: error.message,
    });
  }
};

/**
 * Mark all notifications as read
 */
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const companyId = req.companyId || req.user.companyId || null;
    const now = new Date();

    await Notification.updateMany(
      { userId, ...(companyId && { companyId }), isRead: false },
      { isRead: true, readAt: now }
    );

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
      unreadCount: 0,
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark all notifications as read',
      error: error.message,
    });
  }
};

/**
 * Delete notification
 */
export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const companyId = req.companyId || req.user.companyId || null;

    const notification = await Notification.findOneAndDelete({
      _id: id,
      userId,
      ...(companyId && { companyId }),
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Notification deleted',
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete notification',
      error: error.message,
    });
  }
};

/**
 * Delete multiple notifications
 */
export const deleteMultipleNotifications = async (req, res) => {
  try {
    const { notificationIds } = req.body;
    const userId = req.user.id;
    const companyId = req.companyId || req.user.companyId || null;

    if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'notificationIds array is required',
      });
    }

    const result = await Notification.deleteMany({
      _id: { $in: notificationIds },
      userId,
      ...(companyId && { companyId }),
    });

    res.status(200).json({
      success: true,
      message: 'Notifications deleted',
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error('Error deleting multiple notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete notifications',
      error: error.message,
    });
  }
};

/**
 * Get unread count
 */
export const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;
    const companyId = req.companyId || req.user.companyId || null;

    const unreadCount = await Notification.getUnreadCount(userId, companyId);

    res.status(200).json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get unread count',
      error: error.message,
    });
  }
};

/**
 * Clear all notifications
 */
export const clearAllNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const companyId = req.companyId || req.user.companyId || null;

    await Notification.deleteMany({ userId, ...(companyId && { companyId }) });

    res.status(200).json({
      success: true,
      message: 'All notifications cleared',
    });
  } catch (error) {
    console.error('Error clearing notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear notifications',
      error: error.message,
    });
  }
};
