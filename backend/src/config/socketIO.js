/**
 * Socket.io Real-Time Communication Setup
 */

import { initializeNotificationService } from '../services/notificationService.js';
import User from '../models/User.js';

export const setupSocketIO = (io) => {
  console.log('🔌 Setting up Socket.io connections...');

  // Initialize notification service
  initializeNotificationService(io);

  // Connection middleware - authenticate user
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication token required'));
      }

      // In production, verify JWT token here
      // For now, we'll accept any token
      socket.userId = socket.handshake.auth.userId;
      socket.companyId = socket.handshake.auth.companyId;

      if (!socket.userId) {
        return next(new Error('User ID required'));
      }

      next();
    } catch (error) {
      console.error('Socket authentication error:', error);
      next(new Error('Authentication failed'));
    }
  });

  // ════════════════════════════════════════════════════════════
  // CONNECTION EVENT
  // ════════════════════════════════════════════════════════════

  io.on('connection', (socket) => {
    const userId = socket.userId;
    const companyId = socket.companyId;

    console.log(`✅ User ${userId} connected (Socket: ${socket.id})`);

    // Join user-specific room
    socket.join(`user:${userId}`);
    
    // Join company room (for broadcasts)
    if (companyId) {
      socket.join(`company:${companyId}`);
    }

    // Broadcast user is online
    io.emit('user_online', {
      userId,
      timestamp: new Date(),
    });

    // ════════════════════════════════════════════════════════════
    // EVENT HANDLERS
    // ════════════════════════════════════════════════════════════

    /**
     * Notification subscription
     */
    socket.on('subscribe_notifications', () => {
      console.log(`User ${userId} subscribed to notifications`);
      socket.emit('subscribed', {
        message: 'Successfully subscribed to notifications',
      });
    });

    /**
     * Typing status
     */
    socket.on('typing', (data) => {
      // Broadcast typing status to relevant users
      if (data.roomId) {
        socket.broadcast.to(data.roomId).emit('user_typing', {
          userId,
          roomId: data.roomId,
        });
      }
    });

    /**
     * Stop typing
     */
    socket.on('stop_typing', (data) => {
      if (data.roomId) {
        socket.broadcast.to(data.roomId).emit('user_stopped_typing', {
          userId,
          roomId: data.roomId,
        });
      }
    });

    /**
     * Presence update (last seen)
     */
    socket.on('presence_update', (data) => {
      // Broadcast presence to company
      if (companyId) {
        io.to(`company:${companyId}`).emit('presence_update', {
          userId,
          status: data.status, // 'online', 'idle', 'away', 'offline'
          timestamp: new Date(),
        });
      }
    });

    /**
     * Activity broadcast (for collaborative features)
     */
    socket.on('activity', (data) => {
      // Broadcast activity to relevant room
      const { roomId, action, entity, data: activityData } = data;
      
      if (roomId) {
        socket.broadcast.to(roomId).emit('activity_update', {
          userId,
          action,
          entity,
          data: activityData,
          timestamp: new Date(),
        });
      }
    });

    /**
     * Ping/Pong for connection health
     */
    socket.on('ping', () => {
      socket.emit('pong', {
        timestamp: new Date(),
      });
    });

    /**
     * Mark notification as read
     */
    socket.on('mark_notification_read', (data) => {
      // Backend will handle this via REST API
      // Socket just emits event for UI update
      io.to(`user:${userId}`).emit('notification_read', {
        notificationId: data.notificationId,
      });
    });

    /**
     * Clear all notifications
     */
    socket.on('clear_notifications', () => {
      io.to(`user:${userId}`).emit('notifications_cleared');
    });

    /**
     * Request user status
     */
    socket.on('check_user_online', (data) => {
      const targetUserId = data.userId;
      // Check if user is in any room
      const clientsInRoom = io.sockets.adapter.rooms.get(`user:${targetUserId}`);
      const isOnline = clientsInRoom && clientsInRoom.size > 0;

      socket.emit('user_status', {
        userId: targetUserId,
        isOnline,
        timestamp: new Date(),
      });
    });

    // ════════════════════════════════════════════════════════════
    // DISCONNECTION EVENT
    // ════════════════════════════════════════════════════════════

    socket.on('disconnect', () => {
      console.log(`🔌 User ${userId} disconnected (Socket: ${socket.id})`);

      // Broadcast user is offline
      io.emit('user_offline', {
        userId,
        timestamp: new Date(),
      });
    });

    // ════════════════════════════════════════════════════════════
    // ERROR HANDLING
    // ════════════════════════════════════════════════════════════

    socket.on('error', (error) => {
      console.error(`Socket error for user ${userId}:`, error);
    });
  });

  // ════════════════════════════════════════════════════════════
  // CLEANUP & MAINTENANCE
  // ════════════════════════════════════════════════════════════

  // Periodic cleanup of old notifications (daily)
  setInterval(async () => {
    try {
      const result = await cleanupOldNotifications();
      if (result.deletedCount > 0) {
        console.log(`🧹 Cleaned up ${result.deletedCount} old notifications`);
      }
    } catch (error) {
      console.error('Error cleaning up notifications:', error);
    }
  }, 24 * 60 * 60 * 1000); // Daily

  console.log('✅ Socket.io setup complete');
};

/**
 * Cleanup old notifications (helper)
 */
const cleanupOldNotifications = async () => {
  const Notification = (await import('../models/Notification.js')).default;
  return await Notification.cleanupOldNotifications(30); // Keep 30 days
};

/**
 * Broadcast to specific room
 */
export const broadcastToRoom = (io, roomId, event, data) => {
  io.to(roomId).emit(event, {
    ...data,
    timestamp: new Date(),
  });
};

/**
 * Broadcast to user
 */
export const broadcastToUser = (io, userId, event, data) => {
  io.to(`user:${userId}`).emit(event, {
    ...data,
    timestamp: new Date(),
  });
};

/**
 * Broadcast to company
 */
export const broadcastToCompany = (io, companyId, event, data) => {
  io.to(`company:${companyId}`).emit(event, {
    ...data,
    timestamp: new Date(),
  });
};

export default setupSocketIO;
