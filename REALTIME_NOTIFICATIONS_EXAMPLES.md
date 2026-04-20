/**
 * Real-Time Notifications Integration Examples
 * 
 * This file shows how to integrate real-time notifications into existing routes
 * Copy these patterns into your route handlers
 */

// ════════════════════════════════════════════════════════════
// BOOKING ROUTES EXAMPLE
// ════════════════════════════════════════════════════════════

/*
import express from 'express';
import Booking from '../models/Booking.js';
import Property from '../models/Property.js';
import Company from '../models/Company.js';
import {
  notifyBookingCreated,
  notifyBookingStatusChanged,
  notifyBookingReminder,
} from '../services/notificationService.js';

const router = express.Router();

// Create booking and notify
router.post('/bookings', async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.populate('property agent client');
    await booking.save();

    const company = await Company.findById(booking.companyId);

    // Send notification to property agent
    if (booking.agent) {
      await notifyBookingCreated(booking.agent._id, company._id, {
        _id: booking._id,
        propertyTitle: booking.property.name,
        clientName: booking.client.name,
        visitDate: booking.visitDate,
      });
    }

    // Send notification to admin
    await notifyBookingCreated(company.adminId, company._id, {
      _id: booking._id,
      propertyTitle: booking.property.name,
      clientName: booking.client.name,
      visitDate: booking.visitDate,
    });

    res.status(201).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update booking status and notify
router.patch('/bookings/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('agent property');

    const company = await Company.findById(booking.companyId);
    const oldStatus = booking.status;
    const newStatus = status;

    // Notify status change
    await notifyBookingStatusChanged(
      booking.agent._id,
      company._id,
      booking,
      oldStatus,
      newStatus
    );

    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
*/

// ════════════════════════════════════════════════════════════
// DEAL ROUTES EXAMPLE
// ════════════════════════════════════════════════════════════

/*
import express from 'express';
import Deal from '../models/Deal.js';
import Company from '../models/Company.js';
import {
  notifyDealCreated,
  notifyDealStatusChanged,
} from '../services/notificationService.js';

const router = express.Router();

// Create deal and notify
router.post('/deals', async (req, res) => {
  try {
    const deal = new Deal(req.body);
    await deal.save();

    const company = await Company.findById(deal.companyId);

    // Notify deal owner
    await notifyDealCreated(deal.ownerId, company._id, {
      _id: deal._id,
      title: deal.title,
      dealValue: deal.dealValue,
      clientName: deal.clientName,
    });

    // Notify team members
    for (const memberId of deal.teamMembers) {
      await notifyDealCreated(memberId, company._id, {
        _id: deal._id,
        title: deal.title,
        dealValue: deal.dealValue,
        clientName: deal.clientName,
      });
    }

    res.status(201).json({ success: true, data: deal });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update deal status and notify
router.patch('/deals/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const deal = await Deal.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    const company = await Company.findById(deal.companyId);

    // Notify status change to owner
    await notifyDealStatusChanged(
      deal.ownerId,
      company._id,
      deal,
      deal.status,
      status
    );

    res.json({ success: true, data: deal });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
*/

// ════════════════════════════════════════════════════════════
// TASK ROUTES EXAMPLE
// ════════════════════════════════════════════════════════════

/*
import express from 'express';
import Task from '../models/Task.js';
import Company from '../models/Company.js';
import User from '../models/User.js';
import { notifyTaskAssigned } from '../services/notificationService.js';

const router = express.Router();

// Create task and notify assignee
router.post('/tasks', async (req, res) => {
  try {
    const task = new Task(req.body);
    await task.save();

    const company = await Company.findById(task.companyId);
    const assignedUser = await User.findById(task.assignedTo);
    const creatorUser = await User.findById(task.createdBy);

    // Notify assigned user
    if (task.assignedTo) {
      await notifyTaskAssigned(
        task.assignedTo,
        company._id,
        {
          _id: task._id,
          title: task.title,
          dueDate: task.dueDate,
          priority: task.priority,
        },
        creatorUser?.name || 'Admin'
      );
    }

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Reassign task
router.patch('/tasks/:id/assign', async (req, res) => {
  try {
    const { assignedTo } = req.body;
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { assignedTo },
      { new: true }
    );

    const company = await Company.findById(task.companyId);
    const currentUser = await User.findById(req.userId);

    // Notify new assignee
    await notifyTaskAssigned(
      assignedTo,
      company._id,
      {
        _id: task._id,
        title: task.title,
        dueDate: task.dueDate,
        priority: task.priority,
      },
      currentUser?.name || 'Admin'
    );

    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
*/

// ════════════════════════════════════════════════════════════
// COMMISSION ROUTES EXAMPLE
// ════════════════════════════════════════════════════════════

/*
import express from 'express';
import Commission from '../models/Commission.js';
import Company from '../models/Company.js';
import { notifyCommissionApproved } from '../services/notificationService.js';

const router = express.Router();

// Approve commission and notify
router.patch('/commissions/:id/approve', async (req, res) => {
  try {
    const commission = await Commission.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { new: true }
    );

    const company = await Company.findById(commission.companyId);

    // Notify agent about approval
    await notifyCommissionApproved(
      commission.agentId,
      company._id,
      {
        _id: commission._id,
        amount: commission.amount,
        employeeName: commission.agentName,
      }
    );

    res.json({ success: true, data: commission });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
*/

// ════════════════════════════════════════════════════════════
// CONTACT ROUTES EXAMPLE
// ════════════════════════════════════════════════════════════

/*
import express from 'express';
import Contact from '../models/Contact.js';
import Company from '../models/Company.js';
import { notifyContactCreated } from '../services/notificationService.js';

const router = express.Router();

// Create contact and notify assigned agent
router.post('/contacts', async (req, res) => {
  try {
    const contact = new Contact(req.body);
    await contact.save();

    const company = await Company.findById(contact.companyId);

    // Notify assigned agent
    if (contact.assignedAgent) {
      await notifyContactCreated(
        contact.assignedAgent,
        company._id,
        {
          _id: contact._id,
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
        }
      );
    }

    res.status(201).json({ success: true, data: contact });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
*/

// ════════════════════════════════════════════════════════════
// SITE VISIT ROUTES EXAMPLE
// ════════════════════════════════════════════════════════════

/*
import express from 'express';
import SiteVisit from '../models/SiteVisit.js';
import Company from '../models/Company.js';
import { notifyVisitScheduled } from '../services/notificationService.js';

const router = express.Router();

// Schedule site visit and notify
router.post('/site-visits', async (req, res) => {
  try {
    const siteVisit = new SiteVisit(req.body);
    await siteVisit.populate('agentId property');
    await siteVisit.save();

    const company = await Company.findById(siteVisit.companyId);

    // Notify assigned agent
    if (siteVisit.agentId) {
      await notifyVisitScheduled(
        siteVisit.agentId._id,
        company._id,
        {
          _id: siteVisit._id,
          visitDate: siteVisit.visitDate,
          propertyTitle: siteVisit.property.name,
          clientName: siteVisit.clientName,
        }
      );
    }

    res.status(201).json({ success: true, data: siteVisit });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
*/

// ════════════════════════════════════════════════════════════
// FRONTEND INTEGRATION EXAMPLES
// ════════════════════════════════════════════════════════════

/*
// In your React component (e.g., BookingPage.tsx)

import React from 'react';
import { useRealtimeNotifications } from '../hooks/useRealtimeNotifications';

export const BookingPage = () => {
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
      console.log('New booking notification:', notification);
    },
  });

  // Filter only booking notifications
  const bookingNotifications = notifications.filter(
    n => n.type === 'booking_created' || n.type === 'booking_status_changed'
  );

  return (
    <div>
      <h1>Bookings</h1>
      
      {/* Connection status */}
      <div className="mb-4">
        <span className={isConnected ? 'text-green-600' : 'text-red-600'}>
          {isConnected ? '✅ Connected' : '❌ Disconnected'}
        </span>
      </div>

      {/* Unread count badge */}
      <div className="mb-4">
        Unread notifications: <span className="badge">{unreadCount}</span>
      </div>

      {/* Notifications list */}
      <div>
        {bookingNotifications.map(notif => (
          <div key={notif.id} className="notification-item">
            <h3>{notif.title}</h3>
            <p>{notif.message}</p>
            <small>{new Date(notif.timestamp).toLocaleString()}</small>
            
            {notif.link && <a href={notif.link}>View Details</a>}
            
            {!notif.isRead && (
              <button onClick={() => markAsRead(notif.id)}>
                Mark as Read
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Clear all button */}
      {bookingNotifications.length > 0 && (
        <button onClick={clearNotifications} className="mt-4">
          Clear All
        </button>
      )}
    </div>
  );
};
*/

// ════════════════════════════════════════════════════════════
// BEST PRACTICES
// ════════════════════════════════════════════════════════════

/*
✅ DO:
- Always await notification sending to catch errors
- Include relevant IDs for tracking
- Use specific notification types for filtering
- Validate user permissions before notifying
- Set appropriate priority levels
- Include action links when applicable
- Handle connection disconnections gracefully
- Clean up old notifications periodically

❌ DON'T:
- Send notifications without await
- Include sensitive data in notifications
- Send duplicate notifications
- Use generic notification types
- Forget to handle socket disconnections
- Leave notifications forever in memory
- Send notifications without verifying recipients
- Ignore error responses from notification service
*/

export default {
  // This file is for documentation and examples only
  // Copy patterns into your own route handlers
};
