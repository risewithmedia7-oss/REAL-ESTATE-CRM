# Real-Time Notifications API Documentation

## Overview

This document describes the real-time notification system API for Estate Luxe Glow. The system uses Socket.io for WebSocket communication and provides both backend notification emission and frontend real-time reception.

## Table of Contents

1. [Socket.io Events](#socketio-events)
2. [Backend Notification Functions](#backend-notification-functions)
3. [Frontend Hook API](#frontend-hook-api)
4. [Notification Schema](#notification-schema)
5. [Error Handling](#error-handling)
6. [Examples](#examples)

---

## Socket.io Events

### Server-to-Client Events

#### `notification_received`

Emitted when a new notification is received by a user.

**Payload:**
```typescript
{
  id: string;                              // Unique notification ID
  type: 'booking' | 'deal' | 'task' | ... // Notification type
  title: string;                           // Notification title
  message: string;                         // Notification message
  link?: string;                           // Link to related resource
  priority: 'low' | 'normal' | 'high' | 'urgent';
  timestamp: string | Date;                // When notification was created
  metadata?: Record<string, any>;          // Additional data
}
```

**Usage:**
```javascript
socket.on('notification_received', (notification) => {
  console.log('New notification:', notification);
  // Handle notification in UI
});
```

---

#### `unread_count`

Emitted when unread notification count changes.

**Payload:**
```typescript
{
  unreadCount: number;  // Number of unread notifications
  timestamp: string | Date;
}
```

---

#### `user_typing`

Emitted when another user starts typing.

**Payload:**
```typescript
{
  userId: string;
  roomId: string;
}
```

---

#### `user_stopped_typing`

Emitted when another user stops typing.

**Payload:**
```typescript
{
  userId: string;
  roomId: string;
}
```

---

#### `user_online`

Emitted when a user comes online.

**Payload:**
```typescript
{
  userId: string;
  timestamp: string | Date;
}
```

---

#### `user_offline`

Emitted when a user goes offline.

**Payload:**
```typescript
{
  userId: string;
  timestamp: string | Date;
}
```

---

#### `presence_update`

Emitted for presence status changes.

**Payload:**
```typescript
{
  userId: string;
  status: 'online' | 'idle' | 'away' | 'offline';
  timestamp: string | Date;
}
```

---

#### `activity_update`

Emitted for real-time activity broadcasts.

**Payload:**
```typescript
{
  userId: string;
  action: string;
  entity: string;
  data: Record<string, any>;
  timestamp: string | Date;
}
```

---

#### `pong`

Response to ping for connection health check.

**Payload:**
```typescript
{
  timestamp: string | Date;
}
```

---

#### `user_status`

Response to user online check.

**Payload:**
```typescript
{
  userId: string;
  isOnline: boolean;
  timestamp: string | Date;
}
```

---

### Client-to-Server Events

#### `subscribe_notifications`

Subscribe to notification updates.

**Emit:**
```javascript
socket.emit('subscribe_notifications');
```

**Response:**
```javascript
socket.on('subscribed', {
  message: 'Successfully subscribed to notifications'
});
```

---

#### `typing`

Indicate user is typing in a room.

**Emit:**
```javascript
socket.emit('typing', {
  roomId: string;
});
```

---

#### `stop_typing`

Indicate user stopped typing.

**Emit:**
```javascript
socket.emit('stop_typing', {
  roomId: string;
});
```

---

#### `presence_update`

Update user presence status.

**Emit:**
```javascript
socket.emit('presence_update', {
  status: 'online' | 'idle' | 'away' | 'offline';
});
```

---

#### `activity`

Broadcast activity to a room.

**Emit:**
```javascript
socket.emit('activity', {
  roomId: string;
  action: string;       // 'create', 'update', 'delete', etc.
  entity: string;       // 'Document', 'Deal', 'Property', etc.
  data: Record<string, any>;
});
```

---

#### `mark_notification_read`

Mark a notification as read.

**Emit:**
```javascript
socket.emit('mark_notification_read', {
  notificationId: string;
});
```

---

#### `clear_notifications`

Clear all notifications for current user.

**Emit:**
```javascript
socket.emit('clear_notifications');
```

---

#### `check_user_online`

Check if a specific user is online.

**Emit:**
```javascript
socket.emit('check_user_online', {
  userId: string;
});

// Listen for response
socket.on('user_status', (data) => {
  console.log(`User ${data.userId} is ${data.isOnline ? 'online' : 'offline'}`);
});
```

---

#### `ping`

Check connection health.

**Emit:**
```javascript
socket.emit('ping');

// Listen for response
socket.on('pong', (data) => {
  const latency = Date.now() - sentTime;
  console.log(`Latency: ${latency}ms`);
});
```

---

## Backend Notification Functions

### Core Functions

#### `notifyUser(userId, notificationData, shouldBroadcast = true)`

Send a notification to a specific user.

**Parameters:**
- `userId` (string): Target user ID
- `notificationData` (object): Notification data
- `shouldBroadcast` (boolean): Whether to emit via Socket.io

**Returns:** Promise<Notification>

**Example:**
```javascript
await notifyUser(userId, {
  type: 'booking_created',
  title: 'New Booking',
  message: 'You have a new booking',
  link: '/bookings/123',
  priority: 'high',
}, true);
```

---

#### `notifyUsers(userIds, notificationData)`

Send same notification to multiple users.

**Parameters:**
- `userIds` (string[]): Array of user IDs
- `notificationData` (object): Notification data

**Returns:** Promise<Notification[]>

---

#### `notifyCompanyAdmins(companyId, notificationData)`

Broadcast notification to all admins of a company.

**Parameters:**
- `companyId` (string): Company ID
- `notificationData` (object): Notification data

**Returns:** Promise<boolean>

---

#### `broadcastSystemNotification(message, data = {})`

Send system-wide notification to all connected users.

**Parameters:**
- `message` (string): Notification message
- `data` (object): Additional data

**Example:**
```javascript
await broadcastSystemNotification('System maintenance in 5 minutes', {});
```

---

### Booking Notifications

#### `notifyBookingCreated(userId, companyId, bookingData)`

Notify about new booking creation.

**Parameters:**
```typescript
{
  userId: string;
  companyId: string;
  bookingData: {
    _id: ObjectId;
    propertyTitle: string;
    clientName: string;
    visitDate: Date;
  }
}
```

**Example:**
```javascript
await notifyBookingCreated(
  booking.agent._id,
  booking.companyId,
  {
    _id: booking._id,
    propertyTitle: booking.property.name,
    clientName: booking.client.name,
    visitDate: booking.visitDate,
  }
);
```

---

#### `notifyBookingStatusChanged(userId, companyId, bookingData, oldStatus, newStatus)`

Notify about booking status change.

**Example:**
```javascript
await notifyBookingStatusChanged(
  booking.agent._id,
  booking.companyId,
  booking,
  'pending',
  'confirmed'
);
```

---

#### `notifyBookingReminder(userId, companyId, bookingData)`

Send booking reminder notification.

**Example:**
```javascript
await notifyBookingReminder(
  booking.agent._id,
  booking.companyId,
  booking
);
```

---

### Deal Notifications

#### `notifyDealCreated(userId, companyId, dealData)`

Notify about new deal creation.

**Example:**
```javascript
await notifyDealCreated(
  deal.ownerId,
  deal.companyId,
  {
    _id: deal._id,
    title: deal.title,
    dealValue: deal.dealValue,
    clientName: deal.clientName,
  }
);
```

---

#### `notifyDealStatusChanged(userId, companyId, dealData, oldStatus, newStatus)`

Notify about deal status change.

**Example:**
```javascript
await notifyDealStatusChanged(
  deal.ownerId,
  deal.companyId,
  deal,
  'open',
  'closed'
);
```

---

### Contact Notifications

#### `notifyContactCreated(userId, companyId, contactData)`

Notify about new contact creation.

**Example:**
```javascript
await notifyContactCreated(
  contact.assignedAgent._id,
  contact.companyId,
  {
    _id: contact._id,
    name: contact.name,
    email: contact.email,
    phone: contact.phone,
  }
);
```

---

### Task Notifications

#### `notifyTaskAssigned(userId, companyId, taskData, assignedByName)`

Notify user about task assignment.

**Example:**
```javascript
await notifyTaskAssigned(
  task.assignedTo,
  task.companyId,
  {
    _id: task._id,
    title: task.title,
    dueDate: task.dueDate,
    priority: task.priority,
  },
  currentUser.name
);
```

---

### Commission Notifications

#### `notifyCommissionApproved(userId, companyId, commissionData)`

Notify about commission approval.

**Example:**
```javascript
await notifyCommissionApproved(
  commission.agentId,
  commission.companyId,
  {
    _id: commission._id,
    amount: commission.amount,
    employeeName: commission.agentName,
  }
);
```

---

### Site Visit Notifications

#### `notifyVisitScheduled(userId, companyId, visitData)`

Notify about scheduled site visit.

**Example:**
```javascript
await notifyVisitScheduled(
  siteVisit.agentId,
  siteVisit.companyId,
  {
    _id: siteVisit._id,
    visitDate: siteVisit.visitDate,
    propertyTitle: siteVisit.property.name,
  }
);
```

---

### Security Notifications

#### `notifyAccountLocked(userId, companyId, attemptCount)`

Notify about account lock due to failed login attempts.

**Example:**
```javascript
await notifyAccountLocked(userId, companyId, 5);
```

---

#### `notifyPasswordReset(userId, companyId)`

Notify about password reset.

**Example:**
```javascript
await notifyPasswordReset(userId, companyId);
```

---

#### `notifyEmailVerified(userId, companyId)`

Notify about email verification completion.

**Example:**
```javascript
await notifyEmailVerified(userId, companyId);
```

---

## Frontend Hook API

### `useRealtimeNotifications(options)`

Main React hook for managing real-time notifications.

**Options:**
```typescript
{
  enabled?: boolean;              // Enable/disable notifications (default: true)
  showToast?: boolean;            // Show toast notifications (default: true)
  onNotification?: (notification: Notification) => void;  // Callback on new notification
}
```

**Returns:**
```typescript
{
  // State
  notifications: Notification[];
  unreadCount: number;
  isConnected: boolean;
  typingUsers: string[];
  onlineUsers: string[];

  // Methods
  markAsRead: (notificationId: string) => void;
  clearNotifications: () => void;
  sendTyping: (roomId: string) => void;
  stopTyping: (roomId: string) => void;
  updatePresence: (status: 'online' | 'idle' | 'away' | 'offline') => void;
  checkUserOnline: (userId: string) => Promise<boolean>;
  broadcastActivity: (roomId: string, action: string, entity: string, data: any) => void;
  ping: () => Promise<number>;

  socket: Socket | null;
}
```

**Example:**
```javascript
const {
  notifications,
  unreadCount,
  isConnected,
  markAsRead,
} = useRealtimeNotifications({
  enabled: true,
  showToast: true,
  onNotification: (notif) => {
    console.log('New notification:', notif);
  },
});
```

---

## Notification Schema

### Database Model

```typescript
interface Notification {
  _id: ObjectId;
  userId: ObjectId;           // Recipient user
  companyId: ObjectId;        // Company context
  type: string;               // 'booking', 'deal', 'contact', etc.
  title: string;              // Notification title
  message: string;            // Notification message
  link?: string;              // Link to resource (/bookings/123)
  priority: 'low' | 'normal' | 'high' | 'urgent';
  isRead: boolean;            // Read status
  relatedId?: ObjectId;       // ID of related entity
  relatedType?: string;       // Type of related entity
  metadata?: Record<string, any>;  // Additional data
  createdAt: Date;
  updatedAt: Date;
}
```

### MongoDB Document Example

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439012",
  "companyId": "507f1f77bcf86cd799439013",
  "type": "booking_created",
  "title": "New Booking",
  "message": "New booking for Luxury Apartment - Prime Location",
  "link": "/bookings/507f1f77bcf86cd799439014",
  "priority": "high",
  "isRead": false,
  "relatedId": "507f1f77bcf86cd799439014",
  "relatedType": "Booking",
  "metadata": {
    "propertyTitle": "Luxury Apartment",
    "clientName": "John Doe",
    "visitDate": "2024-02-15T10:00:00Z"
  },
  "createdAt": "2024-02-14T15:30:00Z",
  "updatedAt": "2024-02-14T15:30:00Z"
}
```

---

## Error Handling

### Server Errors

#### Authentication Error

```javascript
{
  error: 'Authentication token required',
  code: 'AUTH_REQUIRED'
}
```

#### Notification Sending Error

```javascript
try {
  await notifyUser(userId, notificationData);
} catch (error) {
  console.error('Failed to send notification:', error.message);
  // Handle error - log, alert admin, queue for retry
}
```

---

### Client Errors

#### Connection Error

```javascript
socket.on('connect_error', (error) => {
  console.error('Connection error:', error);
  // Show UI indicator, retry after delay
});
```

#### Socket Error

```javascript
socket.on('error', (error) => {
  console.error('Socket error:', error);
});
```

---

## Examples

### Example 1: Send Booking Notification

**Backend Route:**
```javascript
router.post('/bookings', async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.populate('agent property client');
    await booking.save();

    // Send notification
    await notifyBookingCreated(
      booking.agent._id,
      booking.companyId,
      {
        _id: booking._id,
        propertyTitle: booking.property.name,
        clientName: booking.client.name,
        visitDate: booking.visitDate,
      }
    );

    res.status(201).json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

**Frontend Component:**
```javascript
export function BookingNotifications() {
  const { notifications, unreadCount, markAsRead } = useRealtimeNotifications();
  
  const bookingNotifis = notifications.filter(n => n.type === 'booking_created');

  return (
    <div>
      <h2>Bookings ({bookingNotifs.length})</h2>
      {bookingNotifs.map(notif => (
        <div key={notif.id}>
          <a href={notif.link}>{notif.title}</a>
          <p>{notif.message}</p>
          <button onClick={() => markAsRead(notif.id)}>Read</button>
        </div>
      ))}
    </div>
  );
}
```

---

### Example 2: Real-Time Collaboration

**Backend:**
```javascript
socket.on('activity', (data) => {
  // Broadcast to all users in the room
  socket.broadcast.to(data.roomId).emit('activity_update', {
    userId: socket.userId,
    action: data.action,
    entity: data.entity,
    timestamp: new Date(),
  });
});
```

**Frontend:**
```javascript
export function DocumentEditor() {
  const { broadcastActivity, onlineUsers } = useRealtimeNotifications();

  const handleSave = () => {
    broadcastActivity(
      `document:${docId}`,
      'save',
      'Document',
      { savedAt: new Date() }
    );
  };

  return (
    <div>
      <p>Active: {onlineUsers.length} users</p>
      <button onClick={handleSave}>Save</button>
    </div>
  );
}
```

---

## Rate Limiting

**Recommended limits:**
- Notifications: 5 per second per user
- Typing events: 1 per second per user
- Presence updates: 1 per 10 seconds per user
- Activity events: 10 per second per room

---

## Security Considerations

1. **Authentication**: Always verify JWT token before processing
2. **Authorization**: Check user permissions for shared rooms
3. **Rate Limiting**: Implement rate limits on notification emission
4. **Data Validation**: Sanitize all notification content
5. **Sensitive Data**: Never include passwords, tokens, or PII

---

**Last Updated**: 2024
**API Version**: 1.0.0
