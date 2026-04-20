# Real-Time Notifications Implementation Guide

## Overview

This guide provides step-by-step instructions for implementing and using real-time notifications in the Estate Luxe Glow application using Socket.io.

## Table of Contents

1. [Backend Setup](#backend-setup)
2. [Frontend Setup](#frontend-setup)
3. [Integration Examples](#integration-examples)
4. [Best Practices](#best-practices)
5. [Troubleshooting](#troubleshooting)

---

## Backend Setup

### Step 1: Install Socket.io Dependencies

```bash
cd backend
npm install socket.io
```

### Step 2: Initialize Socket.io in Server

The server is already configured in `src/server.js` with:
- HTTP server creation
- Socket.io initialization with CORS
- Automatic notification service setup

Key configuration:

```javascript
// In src/server.js
import { createServer } from 'http';
import { Server } from 'socket.io';
import { setupSocketIO } from './config/socketIO.js';

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || [
      'http://localhost:5173',
    ],
    credentials: true,
  },
});

setupSocketIO(io);
global.io = io; // Make io available globally

httpServer.listen(PORT);
```

### Step 3: Emit Notifications from Routes

In your route handlers, use the notification service:

```javascript
// Example: src/routes/bookingRoutes.js

import { notifyBookingCreated, notifyNewBooking } from '../services/notificationService.js';

// Create booking
router.post('/bookings', async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.save();

    // Get company info
    const company = await Company.findById(booking.companyId);

    // Notify users
    await notifyBookingCreated(booking.agent, company._id, {
      _id: booking._id,
      propertyTitle: booking.property.name,
      clientName: booking.clientName,
      visitDate: booking.visitDate,
    });

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
```

### Step 4: Available Notification Functions

The notification service provides functions for different events:

```javascript
import {
  notifyBookingCreated,
  notifyBookingStatusChanged,
  notifyBookingReminder,
  notifyDealCreated,
  notifyDealStatusChanged,
  notifyContactCreated,
  notifyTaskAssigned,
  notifyCommissionApproved,
  notifyVisitScheduled,
  broadcastSystemNotification,
} from '../services/notificationService.js';
```

**Booking Notifications:**
```javascript
// New booking
await notifyBookingCreated(userId, companyId, bookingData);

// Booking status changed
await notifyBookingStatusChanged(userId, companyId, bookingData, 'pending', 'confirmed');

// Booking reminder
await notifyBookingReminder(userId, companyId, bookingData);
```

**Deal Notifications:**
```javascript
// New deal
await notifyDealCreated(userId, companyId, dealData);

// Deal status changed
await notifyDealStatusChanged(userId, companyId, dealData, 'open', 'closed');
```

**Other Notifications:**
```javascript
// Contact created
await notifyContactCreated(userId, companyId, contactData);

// Task assigned
await notifyTaskAssigned(userId, companyId, taskData, assignedByName);

// Commission approved
await notifyCommissionApproved(userId, companyId, commissionData);

// Site visit scheduled
await notifyVisitScheduled(userId, companyId, visitData);

// System-wide broadcast
await broadcastSystemNotification('Maintenance in 5 minutes', {});
```

---

## Frontend Setup

### Step 1: Install Socket.io Client

```bash
cd frontend
npm install socket.io-client
```

### Step 2: Use the Real-Time Notifications Hook

In any component:

```javascript
import { useRealtimeNotifications } from '../hooks/useRealtimeNotifications';

export const MyComponent = () => {
  const {
    notifications,
    unreadCount,
    isConnected,
    markAsRead,
    clearNotifications,
  } = useRealtimeNotifications({
    enabled: true,
    showToast: true,
    onNotification: (notification) => {
      console.log('New notification:', notification);
    },
  });

  return (
    <div>
      <p>Unread: {unreadCount}</p>
      <p>Connection: {isConnected ? '✅' : '❌'}</p>
      
      {notifications.map(notif => (
        <div key={notif.id}>
          <h3>{notif.title}</h3>
          <p>{notif.message}</p>
          <button onClick={() => markAsRead(notif.id)}>
            Mark as Read
          </button>
        </div>
      ))}
    </div>
  );
};
```

### Step 3: Add Notification Center to Navbar

In `src/components/Navbar.tsx`:

```javascript
import { NotificationCenter, NotificationBadge } from './NotificationCenter';

export const Navbar = () => {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <nav>
      {/* Other navbar items */}
      
      <button onClick={() => setShowNotifications(!showNotifications)}>
        <NotificationBadge />
      </button>

      {showNotifications && (
        <NotificationCenter 
          isOpen={showNotifications}
          onClose={() => setShowNotifications(false)}
        />
      )}
    </nav>
  );
};
```

---

## Integration Examples

### Example 1: Notifying on New Booking

**Backend (bookingRoutes.js):**

```javascript
import { notifyBookingCreated } from '../services/notificationService.js';

router.post('/bookings', async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.populate('property agent');
    await booking.save();

    // Notify property agent
    await notifyBookingCreated(
      booking.agent._id,
      req.user.companyId,
      {
        _id: booking._id,
        propertyTitle: booking.property.name,
        clientName: booking.clientName,
        visitDate: booking.visitDate,
      }
    );

    res.status(201).json({ 
      success: true,
      message: '✅ Booking created and notification sent',
      booking 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
```

**Frontend (BookingPage.tsx):**

```javascript
import { useRealtimeNotifications } from '../hooks/useRealtimeNotifications';

export const BookingPage = () => {
  const { notifications, unreadCount } = useRealtimeNotifications({
    showToast: true,
  });

  const bookingNotifications = notifications.filter(
    n => n.type === 'booking' || n.type === 'booking_created'
  );

  return (
    <div>
      <h1>Bookings ({bookingNotifications.length})</h1>
      
      {bookingNotifications.map(notif => (
        <div key={notif.id} className="p-4 border rounded">
          <h3>{notif.title}</h3>
          <p>{notif.message}</p>
          <a href={notif.link}>View Booking</a>
        </div>
      ))}
    </div>
  );
};
```

### Example 2: Real-Time Collaboration Indicator

```javascript
export const DocumentEditor = () => {
  const {
    sendTyping,
    stopTyping,
    typingUsers,
    broadcastActivity,
  } = useRealtimeNotifications();

  const handleContentChange = () => {
    sendTyping(`document:${docId}`);
    
    // After 3 seconds of inactivity, stop typing
    setTimeout(() => stopTyping(`document:${docId}`), 3000);
  };

  const handleSave = async () => {
    broadcastActivity(
      `document:${docId}`,
      'save',
      'Document',
      { timestamp: new Date() }
    );
  };

  return (
    <div>
      <div>
        Currently editing: {typingUsers.map(uid => (
          <span key={uid}>👤 {uid}</span>
        ))}
      </div>
      
      <textarea onChange={handleContentChange} />
      <button onClick={handleSave}>Save</button>
    </div>
  );
};
```

### Example 3: Presence Awareness

```javascript
export const TeamStatus = () => {
  const {
    onlineUsers,
    updatePresence,
    checkUserOnline,
  } = useRealtimeNotifications();

  useEffect(() => {
    updatePresence('online');

    const handleBeforeUnload = () => {
      updatePresence('offline');
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [updatePresence]);

  const handleStatusClick = async (userId) => {
    const isOnline = await checkUserOnline(userId);
    console.log(`User ${userId} is ${isOnline ? 'online' : 'offline'}`);
  };

  return (
    <div>
      {onlineUsers.map(userId => (
        <button
          key={userId}
          onClick={() => handleStatusClick(userId)}
          className="flex items-center gap-2"
        >
          <span className="w-2 h-2 bg-green-500 rounded-full" />
          {userId}
        </button>
      ))}
    </div>
  );
};
```

---

## Best Practices

### 1. **Notification Throttling**

Avoid sending too many notifications:

```javascript
// Bad: Sends notification on every keystroke
input.addEventListener('input', () => {
  sendTyping(roomId);
});

// Good: Throttle to once per 1 second
let lastTypingTime = 0;
input.addEventListener('input', () => {
  if (Date.now() - lastTypingTime > 1000) {
    sendTyping(roomId);
    lastTypingTime = Date.now();
  }
});
```

### 2. **Graceful Disconnection Handling**

```javascript
const { isConnected } = useRealtimeNotifications();

return (
  <div>
    {!isConnected && (
      <div className="bg-yellow-100 p-2 text-yellow-800">
        ⚠️ Attempting to reconnect...
      </div>
    )}
  </div>
);
```

### 3. **Priority-Based Filtering**

```javascript
const highPriorityNotifications = notifications.filter(
  n => ['high', 'urgent'].includes(n.priority)
);

const normalNotifications = notifications.filter(
  n => n.priority === 'normal'
);
```

### 4. **Type-Specific Handling**

```javascript
const getNotificationIcon = (type) => {
  const icons = {
    booking: '📅',
    deal: '💼',
    contact: '👤',
    task: '✓',
    commission: '💰',
  };
  return icons[type] || '📬';
};
```

### 5. **Persistence and State Management**

```javascript
// Save notifications to localStorage for recovery
const saveNotifications = (notifications) => {
  localStorage.setItem('notifications', JSON.stringify(notifications));
};

// Restore on mount
useEffect(() => {
  const saved = localStorage.getItem('notifications');
  if (saved) {
    setNotifications(JSON.parse(saved));
  }
}, []);
```

---

## Configuration

### Environment Variables

**Backend (.env):**
```
SOCKET_IO_PING_INTERVAL=25000
SOCKET_IO_PING_TIMEOUT=60000
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

**Frontend (.env):**
```
VITE_API_URL=http://localhost:5000
VITE_ENABLE_NOTIFICATIONS=true
```

### Socket.io Options

Modify in `src/config/socketIO.js`:

```javascript
const io = new Server(httpServer, {
  cors: {
    origin: process.env.ALLOWED_ORIGINS?.split(','),
    credentials: true,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'], // Fallback to polling
  pingInterval: 25000, // Ping every 25s
  pingTimeout: 60000, // Wait 60s for pong
  maxHttpBufferSize: 1e6, // 1MB max message size
});
```

---

## Troubleshooting

### Issue: Notifications Not Appearing

**Diagnosis:**
1. Check if Socket.io is connected: `isConnected` should be `true`
2. Verify backend is emitting via `console.log` in notification service
3. Check browser console for errors

**Solution:**
```javascript
const { isConnected, socket } = useRealtimeNotifications();

useEffect(() => {
  console.log('Connection status:', isConnected);
  console.log('Socket ID:', socket?.id);
}, [isConnected, socket]);
```

### Issue: Frequent Disconnections

**Possible causes:**
- Network timeout issues
- Backend crash
- CORS configuration error

**Fix:**
```javascript
// Increase timeout thresholds
const io = new Server(httpServer, {
  pingInterval: 30000,
  pingTimeout: 120000, // Double the timeout
};
```

### Issue: Memory Leak with Notifications

**Solution:**
```javascript
useEffect(() => {
  // Clean up old notifications after 1 hour
  const interval = setInterval(() => {
    setNotifications(prev => 
      prev.filter(n => 
        Date.now() - new Date(n.timestamp).getTime() < 60 * 60 * 1000
      )
    );
  }, 60 * 1000);

  return () => clearInterval(interval);
}, []);
```

### Issue: Double Notifications

**Cause:** Hook being called twice (React Strict Mode in development)

**Solution:**
```javascript
const notificationIdRef = useRef(new Set());

const handleNotification = (notification) => {
  if (!notificationIdRef.current.has(notification.id)) {
    notificationIdRef.current.add(notification.id);
    // Process notification
    
    // Cleanup after 1 minute
    setTimeout(() => notificationIdRef.current.delete(notification.id), 60000);
  }
};
```

---

## Performance Tips

1. **Lazy Load Notifications**: Load notifications only when notification center is opened
2. **Virtual Scrolling**: Use virtual lists for large notification counts
3. **Batch Updates**: Group multiple notifications before rendering
4. **Debounce Events**: Debounce typing and activity events
5. **Monitor Memory**: Set max notification count (keep last 100)

---

## Security Considerations

1. **Authentication**: Always verify user token before emitting
2. **Authorization**: Check user permissions for shared rooms
3. **Rate Limiting**: Limit notification emission (5 per second per user)
4. **Data Sanitization**: Sanitize notification content to prevent XSS
5. **Sensitive Data**: Never include passwords or tokens in notifications

---

## API Reference

### Hook: `useRealtimeNotifications(options)`

**Options:**
- `enabled` (boolean): Enable/disable notifications
- `showToast` (boolean): Show toast notifications
- `onNotification` (function): Callback for new notifications

**Returns:**
- `notifications`: Array of Notification objects
- `unreadCount`: Number of unread notifications
- `isConnected`: Current connection status
- `typingUsers`: Array of currently typing users
- `onlineUsers`: Array of online users
- `markAsRead(id)`: Mark notification as read
- `clearNotifications()`: Clear all notifications
- `broadcastActivity()`: Broadcast activity
- `updatePresence(status)`: Update user presence
- `ping()`: Check connection latency

### Notification Object

```typescript
interface Notification {
  id: string;
  type: string; // 'booking', 'deal', etc.
  title: string;
  message: string;
  link?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  timestamp: string | Date;
  isRead?: boolean;
}
```

---

## Migration Guide (Existing Projects)

If migrating from REST polling to Socket.io:

1. Install Socket.io: `npm install socket.io-client`
2. Replace API polling calls with hook
3. Update notification components
4. Test connection handling
5. Monitor performance improvements

---

## Support & Resources

- [Socket.io Documentation](https://socket.io/docs)
- [MongoDB Notifications Model](../models/Notification.js)
- [Server Configuration](../config/socketIO.js)
- [Notification Service](../services/notificationService.js)

---

**Last Updated:** 2024
**Version:** 1.0.0
