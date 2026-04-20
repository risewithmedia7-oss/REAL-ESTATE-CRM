/**
 * Real-Time Notifications Component
 * Displays notifications from Socket.io
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useRealtimeNotifications } from '../hooks/useRealtimeNotifications';
import type { Notification } from '../hooks/useRealtimeNotifications';

interface NotificationCenterProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ isOpen = true, onClose }) => {
  const { notifications, unreadCount, isConnected, markAsRead, clearNotifications } =
    useRealtimeNotifications({
      showToast: true,
    });

  const [displayMode] = useState<'dropdown' | 'modal'>('dropdown');

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent':
      case 'high':
        return <AlertCircle className="h-4 w-4" />;
      case 'normal':
        return <Bell className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'booking':
      case 'booking_created':
      case 'booking_confirmed':
      case 'booking_cancelled':
        return 'from-blue-500 to-blue-600';
      case 'deal':
      case 'deal_created':
      case 'deal_updated':
      case 'deal_status_changed':
        return 'from-green-500 to-green-600';
      case 'contact':
      case 'contact_created':
      case 'contact_updated':
        return 'from-purple-500 to-purple-600';
      case 'task':
      case 'task_created':
      case 'task_assigned':
      case 'task_completed':
        return 'from-yellow-500 to-yellow-600';
      case 'commission':
      case 'commission_approved':
      case 'commission_paid':
      case 'commission_disputed':
        return 'from-rose-500 to-rose-600';
      case 'system':
      case 'system_alert':
        return 'from-gray-500 to-gray-600';
      default:
        return 'from-blue-500 to-blue-600';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="relative">
      <div className="flex items-center space-x-2">
        <div className="relative">
          <Bell className="h-6 w-6 cursor-pointer text-gray-700 hover:text-gray-900" />
          {unreadCount > 0 && (
            <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
          <span
            className={`absolute bottom-0 right-0 h-2 w-2 rounded-full ${
              isConnected ? 'bg-green-500' : 'animate-pulse bg-gray-400'
            }`}
          />
        </div>
      </div>

      {displayMode === 'dropdown' && (
        <div className="absolute right-0 z-50 mt-2 max-h-96 w-96 max-w-md overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
          <div className="flex items-center justify-between bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 text-white">
            <h3 className="font-semibold">Notifications</h3>
            <div className="flex space-x-2">
              {unreadCount > 0 && (
                <button
                  onClick={() => clearNotifications()}
                  className="text-sm opacity-80 hover:opacity-100"
                >
                  Clear
                </button>
              )}
              {onClose && (
                <button onClick={onClose} className="rounded p-1 hover:bg-blue-600">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-500">
                <Bell className="mx-auto mb-2 h-8 w-8 opacity-50" />
                <p>No notifications yet</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`border-b border-gray-200 px-4 py-3 hover:bg-gray-50 ${
                    notification.isRead ? '' : 'bg-blue-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="mb-1 flex items-center space-x-2">
                        <div className={`rounded bg-gradient-to-r p-1 ${getTypeColor(notification.type)}`}>
                          {getPriorityIcon(notification.priority)}
                        </div>
                        <h4 className="text-sm font-semibold text-gray-900">{notification.title}</h4>
                      </div>
                      <p className="text-sm text-gray-600">{notification.message}</p>
                      <p className="mt-1 text-xs text-gray-400">
                        {new Date(notification.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                    {!notification.isRead && (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="ml-2 text-blue-600 hover:text-blue-700"
                      >
                        <CheckCircle className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {notification.link && (
                    <Link
                      to={notification.link}
                      onClick={() => {
                        markAsRead(notification.id);
                        onClose?.();
                      }}
                      className="mt-2 inline-block text-xs text-blue-600 hover:text-blue-700"
                    >
                      Open
                    </Link>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const NotificationBadge: React.FC = () => {
  const { unreadCount, isConnected } = useRealtimeNotifications({
    showToast: false,
  });

  return (
    <div className="relative inline-flex">
      <Bell className="h-5 w-5 text-gray-700" />
      {unreadCount > 0 && (
        <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
      <span
        className={`absolute -bottom-1 -right-1 h-2 w-2 rounded-full ${
          isConnected ? 'bg-green-500' : 'bg-gray-400'
        }`}
      />
    </div>
  );
};

export const NotificationToast: React.FC<{ notification: Notification }> = ({ notification }) => {
  const [isVisible, setIsVisible] = React.useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsVisible(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed bottom-4 right-4 max-w-md rounded-lg border-l-4 p-4 text-white shadow-lg ${
        notification.priority === 'high' || notification.priority === 'urgent'
          ? 'border-red-700 bg-red-500'
          : 'border-blue-700 bg-blue-500'
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <h4 className="font-semibold">{notification.title}</h4>
          <p className="mt-1 text-sm">{notification.message}</p>
        </div>
        <button
          onClick={() => setIsVisible(false)}
          className="ml-2 text-white hover:opacity-80"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default NotificationCenter;
