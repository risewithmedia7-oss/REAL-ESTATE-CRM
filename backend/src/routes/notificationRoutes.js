import express from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getUserNotifications,
  getNotificationById,
  markNotificationAsRead,
  markMultipleNotificationsAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteMultipleNotifications,
  getUnreadCount,
  clearAllNotifications,
} from '../controllers/notificationController.js';

const router = express.Router();

/**
 * Notification Routes
 * All routes require authentication
 */

// Apply authentication middleware to all routes
router.use(authenticate);

// Get all user notifications (paginated)
router.get('/', getUserNotifications);

// Get unread count
router.get('/unread/count', getUnreadCount);

// Get single notification
router.get('/:id', getNotificationById);

// Mark notification as read
router.put('/:id/read', markNotificationAsRead);

// Mark multiple notifications as read
router.put('/read/multiple', markMultipleNotificationsAsRead);

// Mark all notifications as read
router.put('/read/all', markAllNotificationsAsRead);

// Delete notification
router.delete('/:id', deleteNotification);

// Delete multiple notifications
router.delete('/delete/multiple', deleteMultipleNotifications);

// Clear all notifications
router.delete('/', clearAllNotifications);

export default router;
