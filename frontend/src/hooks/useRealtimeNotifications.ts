/**
 * Real-Time Notifications Hook
 * Manages Socket.io connections and notifications
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import apiClient from '@/lib/api';
import { useToast } from './use-toast';

export interface Notification {
  id: string;
  type: 'booking' | 'deal' | 'contact' | 'task' | 'commission' | 'system' | string;
  title: string;
  message: string;
  link?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent' | 'critical';
  timestamp: string | Date;
  isRead?: boolean;
}

interface UseRealtimeNotificationsOptions {
  enabled?: boolean;
  showToast?: boolean;
  onNotification?: (notification: Notification) => void;
}

const resolveSocketUrl = () => {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/api\/?$/, '');
  }

  if (typeof window !== 'undefined') {
    const { hostname, origin } = window.location;
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
    return isLocalhost ? 'http://localhost:5000' : origin.replace(/\/+$/, '');
  }

  return 'http://localhost:5000';
};

const normalizeNotification = (notification: any): Notification => ({
  id: notification?.id || notification?._id || `notification-${Date.now()}`,
  type: notification?.type || 'system',
  title: notification?.title || 'Notification',
  message: notification?.message || '',
  link: notification?.link || notification?.actionUrl || notification?.actions?.[0]?.url,
  priority: notification?.priority === 'critical' ? 'urgent' : (notification?.priority || 'normal'),
  timestamp: notification?.timestamp || notification?.createdAt || new Date().toISOString(),
  isRead: Boolean(notification?.isRead),
});

export const useRealtimeNotifications = (options: UseRealtimeNotificationsOptions = {}) => {
  const { enabled = true, showToast = true, onNotification } = options;

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());

  const socketRef = useRef<Socket | null>(null);
  const { toast } = useToast();
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  const loadNotifications = useCallback(async () => {
    const token = localStorage.getItem('adminToken') || localStorage.getItem('userToken') || localStorage.getItem('token');
    if (!token) return;

    try {
      const [notificationsResponse, unreadCountResponse] = await Promise.all([
        apiClient.get('/notifications', { params: { limit: 25 } }),
        apiClient.get('/notifications/unread/count'),
      ]);

      const nextNotifications = Array.isArray(notificationsResponse.data?.data)
        ? notificationsResponse.data.data.map(normalizeNotification)
        : [];

      setNotifications(nextNotifications);
      setUnreadCount(unreadCountResponse.data?.unreadCount || 0);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const token = localStorage.getItem('adminToken') || localStorage.getItem('userToken') || localStorage.getItem('token');
    const storedAdmin = localStorage.getItem('adminUser');
    const storedUser = localStorage.getItem('userData');
    const parsedAdmin = storedAdmin ? JSON.parse(storedAdmin) : null;
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    const userId = localStorage.getItem('userId') || parsedAdmin?.id || parsedUser?.id || null;
    const companyId = localStorage.getItem('companyId') || parsedAdmin?.companyId || parsedUser?.companyId || null;

    if (!token || !userId) {
      return;
    }

    void loadNotifications();

    try {
      socketRef.current = io(resolveSocketUrl(), {
        auth: {
          token,
          userId,
          companyId,
        },
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: maxReconnectAttempts,
        transports: ['websocket', 'polling'],
      });

      socketRef.current.on('connect', () => {
        setIsConnected(true);
        reconnectAttempts.current = 0;
        socketRef.current?.emit('subscribe_notifications');

        if (showToast) {
          toast({
            title: 'Connected',
            description: 'Real-time updates enabled',
            duration: 2000,
          });
        }
      });

      socketRef.current.on('disconnect', () => {
        setIsConnected(false);
      });

      const handleIncomingNotification = (incomingNotification: Notification) => {
        const notification = normalizeNotification(incomingNotification);

        setNotifications((prev) => {
          const withoutDuplicate = prev.filter((item) => item.id !== notification.id);
          return [notification, ...withoutDuplicate];
        });
        setUnreadCount((prev) => prev + (notification.isRead ? 0 : 1));

        if (onNotification) {
          onNotification(notification);
        }

        if (showToast && (notification.priority === 'high' || notification.priority === 'urgent')) {
          toast({
            title: notification.title,
            description: notification.message,
            duration: 5000,
          });
        }
      };

      socketRef.current.on('notification_received', handleIncomingNotification);
      socketRef.current.on('notification', handleIncomingNotification);

      socketRef.current.on('notification_read', (data: { notificationId: string }) => {
        setNotifications((prev) =>
          prev.map((notification) =>
            notification.id === data.notificationId ? { ...notification, isRead: true } : notification
          )
        );
      });

      socketRef.current.on('notifications_cleared', () => {
        setNotifications([]);
        setUnreadCount(0);
      });

      socketRef.current.on('unread_count', (data: { unreadCount: number }) => {
        setUnreadCount(data.unreadCount);
      });

      socketRef.current.on('user_typing', (data: { userId: string }) => {
        setTypingUsers((prev) => new Set([...prev, data.userId]));
      });

      socketRef.current.on('user_stopped_typing', (data: { userId: string }) => {
        setTypingUsers((prev) => {
          const updated = new Set(prev);
          updated.delete(data.userId);
          return updated;
        });
      });

      socketRef.current.on('user_online', (data: { userId: string }) => {
        setOnlineUsers((prev) => new Set([...prev, data.userId]));
      });

      socketRef.current.on('user_offline', (data: { userId: string }) => {
        setOnlineUsers((prev) => {
          const updated = new Set(prev);
          updated.delete(data.userId);
          return updated;
        });
      });

      socketRef.current.on('error', (error) => {
        console.error('Socket.io error:', error);
        if (showToast) {
          toast({
            title: 'Connection Error',
            description: 'Failed to connect to real-time updates',
            variant: 'destructive',
            duration: 3000,
          });
        }
      });

      socketRef.current.on('connect_error', (error) => {
        console.error('Connection error:', error);
        reconnectAttempts.current++;
      });
    } catch (error) {
      console.error('Failed to initialize Socket.io:', error);
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [enabled, loadNotifications, onNotification, showToast, toast]);

  const markAsRead = useCallback((notificationId: string) => {
    let decremented = false;

    setNotifications((prev) =>
      prev.map((notification) => {
        if (notification.id !== notificationId || notification.isRead) {
          return notification;
        }

        decremented = true;
        return { ...notification, isRead: true };
      })
    );

    if (decremented) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }

    if (socketRef.current?.connected) {
      socketRef.current.emit('mark_notification_read', { notificationId });
    }

    void apiClient.put(`/notifications/${notificationId}/read`).catch((error) => {
      console.error('Failed to mark notification as read:', error);
    });
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);

    if (socketRef.current?.connected) {
      socketRef.current.emit('clear_notifications');
    }

    void apiClient.delete('/notifications').catch((error) => {
      console.error('Failed to clear notifications:', error);
    });
  }, []);

  const sendTyping = useCallback((roomId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('typing', { roomId });
    }
  }, []);

  const stopTyping = useCallback((roomId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('stop_typing', { roomId });
    }
  }, []);

  const updatePresence = useCallback((status: 'online' | 'idle' | 'away' | 'offline') => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('presence_update', { status });
    }
  }, []);

  const checkUserOnline = useCallback((userId: string): Promise<boolean> => {
    return new Promise((resolve) => {
      if (!socketRef.current?.connected) {
        resolve(false);
        return;
      }

      socketRef.current.emit('check_user_online', { userId });

      const onUserStatus = (data: { userId: string; isOnline: boolean }) => {
        if (data.userId === userId) {
          socketRef.current?.off('user_status', onUserStatus);
          resolve(data.isOnline);
        }
      };

      socketRef.current.on('user_status', onUserStatus);

      setTimeout(() => {
        socketRef.current?.off('user_status', onUserStatus);
        resolve(false);
      }, 5000);
    });
  }, []);

  const broadcastActivity = useCallback((roomId: string, action: string, entity: string, data: any) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('activity', {
        roomId,
        action,
        entity,
        data,
      });
    }
  }, []);

  const ping = useCallback((): Promise<number> => {
    return new Promise((resolve) => {
      if (!socketRef.current?.connected) {
        resolve(-1);
        return;
      }

      const startTime = Date.now();
      socketRef.current.emit('ping');

      const onPong = () => {
        socketRef.current?.off('pong', onPong);
        resolve(Date.now() - startTime);
      };

      socketRef.current.on('pong', onPong);

      setTimeout(() => {
        socketRef.current?.off('pong', onPong);
        resolve(-1);
      }, 5000);
    });
  }, []);

  return {
    notifications,
    unreadCount,
    isConnected,
    typingUsers: Array.from(typingUsers),
    onlineUsers: Array.from(onlineUsers),
    markAsRead,
    clearNotifications,
    sendTyping,
    stopTyping,
    updatePresence,
    checkUserOnline,
    broadcastActivity,
    ping,
    socket: socketRef.current,
  };
};

export default useRealtimeNotifications;
