/**
 * Notification Service
 * Handles emitting and broadcasting notifications
 */

import Notification from '../models/Notification.js';

let io = null;

/**
 * Initialize Socket.io instance
 */
export const initializeNotificationService = (socketIoInstance) => {
  io = socketIoInstance;
  console.log('✅ Notification service initialized with Socket.io');
};

/**
 * Emit notification to specific user
 */
export const notifyUser = async (userId, notificationData, shouldBroadcast = true) => {
  try {
    // Save to database for persistence
    const notification = await Notification.createNotification(notificationData);
    const payload = {
      ...notification.toObject(),
      id: notification._id.toString(),
      link: notification.actionUrl,
      timestamp: notification.createdAt,
      event: 'new_notification',
    };

    // Broadcast via Socket.io if initialized
    if (io && shouldBroadcast) {
      const socketRoom = `user:${userId}`;
      io.to(socketRoom).emit('notification', payload);
      io.to(socketRoom).emit('notification_received', payload);

      // Also emit count update
      const unreadCount = await Notification.getUnreadCount(userId, notification.companyId || null);
      io.to(socketRoom).emit('unread_count', {
        unreadCount,
        timestamp: new Date(),
      });
    }

    return notification;
  } catch (error) {
    console.error('Error notifying user:', error);
    throw error;
  }
};

/**
 * Notify multiple users
 */
export const notifyUsers = async (userIds, notificationData) => {
  try {
    const notifications = await Promise.all(
      userIds.map((userId) =>
        notifyUser(userId, { ...notificationData, userId }, false)
      )
    );

    // Broadcast all at once
    if (io) {
      notifications.forEach((notification) => {
        const socketRoom = `user:${notification.userId}`;
        const payload = {
          ...notification.toObject(),
          id: notification._id.toString(),
          link: notification.actionUrl,
          timestamp: notification.createdAt,
          event: 'new_notification',
        };

        io.to(socketRoom).emit('notification', payload);
        io.to(socketRoom).emit('notification_received', payload);
      });
    }

    return notifications;
  } catch (error) {
    console.error('Error notifying multiple users:', error);
    throw error;
  }
};

/**
 * Notify company admins
 */
export const notifyCompanyAdmins = async (companyId, notificationData) => {
  try {
    // In production, fetch admin IDs from database
    // For now, broadcast to company room
    if (io) {
      const payload = {
        ...notificationData,
        link: notificationData.actionUrl,
        timestamp: new Date(),
        event: 'new_notification',
      };

      io.to(`company:${companyId}`).emit('notification', payload);
      io.to(`company:${companyId}`).emit('notification_received', payload);
    }

    return true;
  } catch (error) {
    console.error('Error notifying company admins:', error);
    throw error;
  }
};

/**
 * Broadcast system notification
 */
export const broadcastSystemNotification = (message, data = {}) => {
  if (io) {
    io.emit('system_notification', {
      message,
      data,
      timestamp: new Date(),
    });
  }
};

/**
 * Contact Created Notification
 */
export const notifyContactCreated = async (userId, companyId, contactData) => {
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'contact_created',
    title: 'New Contact Created',
    message: `New contact: ${contactData.name}`,
    description: `${contactData.email} - ${contactData.phone || 'No phone'}`,
    relatedEntity: 'Contact',
    relatedId: contactData._id,
    data: {
      userName: contactData.createdBy?.name || 'User',
      newValue: contactData,
    },
    actionUrl: `/contacts/${contactData._id}`,
    actions: [
      {
        label: 'View Contact',
        url: `/contacts/${contactData._id}`,
        type: 'primary',
      },
    ],
    priority: 'normal',
  });
  return notification;
};

/**
 * Deal Status Changed Notification
 */
export const notifyDealStatusChanged = async (userId, companyId, dealData, oldStatus, newStatus) => {
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'deal_status_changed',
    title: `Deal Status Changed: ${oldStatus} → ${newStatus}`,
    message: `${dealData.title} is now ${newStatus}`,
    relatedEntity: 'Deal',
    relatedId: dealData._id,
    data: {
      oldValue: oldStatus,
      newValue: newStatus,
      dealTitle: dealData.title,
    },
    actionUrl: `/deals/${dealData._id}`,
    actions: [
      {
        label: 'View Deal',
        url: `/deals/${dealData._id}`,
        type: 'primary',
      },
    ],
    priority: 'high',
  });
  return notification;
};

/**
 * Commission Approved Notification
 */
export const notifyCommissionApproved = async (userId, companyId, commissionData) => {
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'commission_approved',
    title: 'Commission Approved',
    message: `Commission of $${commissionData.amount} approved`,
    description: `Employee: ${commissionData.employeeName}`,
    relatedEntity: 'Commission',
    relatedId: commissionData._id,
    data: {
      amount: commissionData.amount,
      employeeName: commissionData.employeeName,
    },
    actionUrl: `/commissions/${commissionData._id}`,
    actions: [
      {
        label: 'View Commission',
        url: `/commissions/${commissionData._id}`,
        type: 'primary',
      },
    ],
    priority: 'high',
  });
  return notification;
};

/**
 * Visit Scheduled Notification
 */
export const notifyVisitScheduled = async (userId, companyId, visitData) => {
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'visit_scheduled',
    title: 'Site Visit Scheduled',
    message: `Visit scheduled for ${new Date(visitData.visitDate).toLocaleDateString()}`,
    description: `Property: ${visitData.propertyTitle}`,
    relatedEntity: 'SiteVisit',
    relatedId: visitData._id,
    data: {
      propertyTitle: visitData.propertyTitle,
      visitDate: visitData.visitDate,
    },
    actionUrl: `/visits/${visitData._id}`,
    actions: [
      {
        label: 'View Visit',
        url: `/visits/${visitData._id}`,
        type: 'primary',
      },
    ],
    priority: 'normal',
  });
  return notification;
};

/**
 * Task Assigned Notification
 */
export const notifyTaskAssigned = async (userId, companyId, taskData, assignedByName) => {
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'task_assigned',
    title: 'New Task Assigned',
    message: `Task: ${taskData.title}`,
    description: `Assigned by ${assignedByName}`,
    relatedEntity: 'Task',
    relatedId: taskData._id,
    data: {
      taskTitle: taskData.title,
      assignedByName,
      dueDate: taskData.dueDate,
    },
    actionUrl: `/tasks/${taskData._id}`,
    actions: [
      {
        label: 'View Task',
        url: `/tasks/${taskData._id}`,
        type: 'primary',
      },
    ],
    priority: 'normal',
  });
  return notification;
};

/**
 * Account Locked Notification (Security Alert)
 */
export const notifyAccountLocked = async (userId, companyId, attemptCount) => {
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'account_locked',
    title: '🔒 Account Locked',
    message: `Your account has been locked due to ${attemptCount} failed login attempts`,
    description: 'Will unlock automatically in 30 minutes',
    data: {
      attemptCount,
      lockDuration: '30 minutes',
    },
    priority: 'critical',
  });
  return notification;
};

/**
 * Email Verified Notification
 */
export const notifyEmailVerified = async (userId, companyId) => {
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'email_verified',
    title: '✓ Email Verified',
    message: 'Your email address has been successfully verified',
    priority: 'normal',
  });
  return notification;
};

/**
 * Password Reset Notification (Security Alert)
 */
export const notifyPasswordReset = async (userId, companyId) => {
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'password_reset',
    title: '🔐 Password Changed',
    message: 'Your password has been successfully reset',
    description: 'If this was not you, please contact support immediately',
    priority: 'high',
  });
  return notification;
};

/**
 * Admin Message Notification
 */
export const notifyAdminMessage = async (userId, companyId, messageData) => {
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'admin_message',
    title: `Message from ${messageData.adminName}`,
    message: messageData.message,
    data: {
      adminName: messageData.adminName,
      priority: messageData.priority,
    },
    priority: messageData.priority || 'normal',
  });
  return notification;
};

/**
 * System Alert Notification
 */
export const notifySystemAlert = async (userId, companyId, alertData) => {
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'system_alert',
    title: alertData.title,
    message: alertData.message,
    data: alertData.data,
    priority: alertData.priority || 'high',
  });
  return notification;
};

/**
 * Booking Created Notification
 */
export const notifyBookingCreated = async (userId, companyId, bookingData) => {
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'booking_created',
    title: 'New Booking',
    message: `New booking for ${bookingData.propertyTitle || 'property'}`,
    description: `Client: ${bookingData.clientName}`,
    relatedEntity: 'Booking',
    relatedId: bookingData._id,
    data: {
      propertyTitle: bookingData.propertyTitle,
      clientName: bookingData.clientName,
      visitDate: bookingData.visitDate,
    },
    actionUrl: `/bookings/${bookingData._id}`,
    actions: [
      {
        label: 'View Booking',
        url: `/bookings/${bookingData._id}`,
        type: 'primary',
      },
    ],
    priority: 'high',
  });
  return notification;
};

/**
 * Booking Status Changed Notification
 */
export const notifyBookingStatusChanged = async (userId, companyId, bookingData, oldStatus, newStatus) => {
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'booking_status_changed',
    title: `Booking ${newStatus}`,
    message: `Booking for ${bookingData.propertyTitle} is now ${newStatus}`,
    relatedEntity: 'Booking',
    relatedId: bookingData._id,
    data: {
      oldStatus,
      newStatus,
      propertyTitle: bookingData.propertyTitle,
    },
    actionUrl: `/bookings/${bookingData._id}`,
    actions: [
      {
        label: 'View Booking',
        url: `/bookings/${bookingData._id}`,
        type: 'primary',
      },
    ],
    priority: 'normal',
  });
  return notification;
};

/**
 * Booking Reminder Notification
 */
export const notifyBookingReminder = async (userId, companyId, bookingData) => {
  const visitDate = new Date(bookingData.visitDate);
  const dateStr = visitDate.toLocaleDateString();
  
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'booking_reminder',
    title: 'Booking Reminder',
    message: `Reminder: Visit scheduled for ${dateStr}`,
    description: `Property: ${bookingData.propertyTitle}`,
    relatedEntity: 'Booking',
    relatedId: bookingData._id,
    data: {
      propertyTitle: bookingData.propertyTitle,
      clientName: bookingData.clientName,
      visitDate: bookingData.visitDate,
    },
    actionUrl: `/bookings/${bookingData._id}`,
    priority: 'normal',
  });
  return notification;
};

/**
 * Deal Created Notification
 */
export const notifyDealCreated = async (userId, companyId, dealData) => {
  const notification = await notifyUser(userId, {
    userId,
    companyId,
    type: 'deal_created',
    title: 'New Deal',
    message: `New deal: ${dealData.title}`,
    description: `Value: $${dealData.dealValue?.toLocaleString() || '0'}`,
    relatedEntity: 'Deal',
    relatedId: dealData._id,
    data: {
      title: dealData.title,
      dealValue: dealData.dealValue,
      clientName: dealData.clientName,
    },
    actionUrl: `/deals/${dealData._id}`,
    actions: [
      {
        label: 'View Deal',
        url: `/deals/${dealData._id}`,
        type: 'primary',
      },
    ],
    priority: 'high',
  });
  return notification;
};

export default {
  initializeNotificationService,
  notifyUser,
  notifyUsers,
  notifyCompanyAdmins,
  broadcastSystemNotification,
  notifyContactCreated,
  notifyDealStatusChanged,
  notifyCommissionApproved,
  notifyVisitScheduled,
  notifyTaskAssigned,
  notifyAccountLocked,
  notifyEmailVerified,
  notifyPasswordReset,
  notifyAdminMessage,
  notifySystemAlert,
  notifyBookingCreated,
  notifyBookingStatusChanged,
  notifyBookingReminder,
  notifyDealCreated,
};
