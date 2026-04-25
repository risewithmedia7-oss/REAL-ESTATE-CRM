import Booking from '../models/Booking.js';
import User from '../models/User.js';
import Contact from '../models/Contact.js';
import Lead from '../models/Lead.js';
import AutomationRule from '../models/AutomationRule.js';
import { processAutomation } from '../utils/automationEngine.js';

/**
 * Calculate lead score based on various factors
 */
export const calculateLeadScore = (booking) => {
  let score = 0;

  // Quick booking (within 24 hours of property creation)
  if (booking.createdAt) {
    const hoursOld = (Date.now() - new Date(booking.createdAt)) / (1000 * 60 * 60);
    if (hoursOld < 24) score += 30;
    else if (hoursOld < 72) score += 20;
    else if (hoursOld < 7 * 24) score += 10;
  }

  // Based on status progression
  if (booking.status === 'Confirmed') score += 25;
  if (booking.status === 'Completed') score += 50;

  // If has notes/recent activity
  if (booking.notes && booking.notes.length > 20) score += 15;
  if (booking.calledAt) {
    const daysSinceCall = (Date.now() - new Date(booking.calledAt)) / (1000 * 60 * 60 * 24);
    if (daysSinceCall < 1) score += 20;
    else if (daysSinceCall < 3) score += 10;
  }

  // If assigned to employee
  if (booking.assignedTo) score += 10;

  // Cap score at 100
  return Math.min(score, 100);
};

/**
 * Determine priority based on score
 */
export const determinePriority = (score) => {
  if (score >= 70) return 'Hot';
  if (score >= 40) return 'Warm';
  return 'Cold';
};

/**
 * Execute automation rules for a booking
 */
export const executeAutomationRules = async (booking, trigger, triggerValue = null) => {
  try {
    // Also trigger the new automation engine
    void processAutomation(trigger, booking);

    const rules = await AutomationRule.find({
      trigger,
      isActive: true,
      companyId: booking.companyId,
    });

    for (const rule of rules) {
      // Check trigger value if specified
      if (rule.triggerValue && rule.triggerValue !== triggerValue) {
        continue;
      }

      // Execute action
      await executeRuleAction(rule, booking);

      // Update rule execution count
      rule.executionCount = (rule.executionCount || 0) + 1;
      rule.lastExecuted = new Date();
      await rule.save();
    }
  } catch (error) {
    console.error('Error executing automation rules:', error);
  }
};

/**
 * Execute a single rule action
 */
export const executeRuleAction = async (rule, booking) => {
  try {
    switch (rule.action) {
      case 'assign': {
        if (rule.actionValue) {
          booking.assignedTo = rule.actionValue;
          console.log(`Auto-assigned booking ${booking._id} to employee ${rule.actionValue}`);
        }
        break;
      }
      case 'notify': {
        // Simple in-app notification (extended in future)
        console.log(`Notification: ${rule.actionValue} for booking ${booking._id}`);
        break;
      }
      case 'update_status': {
        if (rule.actionValue) {
          booking.status = rule.actionValue;
          console.log(`Auto-updated booking ${booking._id} status to ${rule.actionValue}`);
        }
        break;
      }
      case 'send_reminder': {
        booking.reminderSent = true;
        console.log(`Reminder sent for booking ${booking._id}`);
        break;
      }
      default:
        break;
    }

    if (booking.isModified()) {
      await booking.save();
    }
  } catch (error) {
    console.error('Error executing rule action:', error);
  }
};

/**
 * Check for overdue follow-ups and send reminders
 */
export const checkAndSendFollowUpReminders = async () => {
  try {
    const now = new Date();
    const overdueBookings = await Booking.find({
      nextFollowUpDate: { $lt: now },
      reminderSent: false,
      status: { $in: ['Pending', 'Confirmed'] },
    });

    console.log(`Found ${overdueBookings.length} bookings with overdue follow-ups`);

    for (const booking of overdueBookings) {
      // Mark as reminder sent
      booking.reminderSent = true;
      await booking.save();

      // Execute any reminder automation rules
      await executeAutomationRules(booking, 'inactivity', 'overdue');
    }
  } catch (error) {
    console.error('Error checking follow-up reminders:', error);
  }
};

/**
 * Check for inactive leads (no updates in X days)
 */
export const checkInactiveLeads = async (daysThreshold = 7) => {
  try {
    const thresholdDate = new Date(Date.now() - daysThreshold * 24 * 60 * 60 * 1000);

    const inactiveBookings = await Booking.find({
      updatedAt: { $lt: thresholdDate },
      status: { $in: ['Pending', 'Confirmed'] },
      assignedTo: { $exists: true, $ne: null },
    });

    console.log(`Found ${inactiveBookings.length} inactive bookings`);

    for (const booking of inactiveBookings) {
      await executeAutomationRules(booking, 'inactivity', daysThreshold.toString());
    }
  } catch (error) {
    console.error('Error checking inactive leads:', error);
  }
};

/**
 * Convert a booking to a contact (lead) in CRM
 * Also creates a Lead record for the sales pipeline
 */
export const convertBookingToContact = async (booking, companyId) => {
  try {
    // 1. Create Lead for the pipeline
    const existingLead = await Lead.findOne({ companyId, leadEmail: booking.userEmail, bookingId: booking._id });
    if (!existingLead) {
      const lead = new Lead({
        companyId,
        bookingId: booking._id,
        propertyId: booking.propertyId,
        leadName: booking.userName,
        leadEmail: booking.userEmail,
        leadPhone: booking.userPhone,
        leadSource: 'Website',
        leadStatus: 'New',
        leadStage: 'New Inquiry',
        priority: booking.priority || 'Warm',
        notes: `Automated lead from booking on ${booking.propertyTitle}`,
      });
      await lead.save();
      console.log(`✅ Lead created for sales pipeline: ${lead._id}`);
    }

    // 2. Create/Update Contact (Permanent record)
    const nameParts = booking.userName.trim().split(/\s+/);
    const firstName = nameParts[0] || 'Customer';
    const lastName = nameParts.slice(1).join(' ') || nameParts[0] || 'Visitor';

    const existingContact = await Contact.findOne({ companyId, email: booking.userEmail });

    if (existingContact) {
      // Link booking to existing contact
      if (!existingContact.bookings.includes(booking._id)) {
        existingContact.bookings.push(booking._id);
        await existingContact.save();
      }
      console.log(`✅ Booking linked to existing contact: ${existingContact._id}`);
      return existingContact;
    }

    // Create new contact from booking
    const contact = new Contact({
      firstName,
      lastName,
      email: booking.userEmail,
      phone: booking.userPhone,
      companyId,
      contactType: 'Buyer',
      source: 'Website',
      status: 'New',
      engagementLevel: 'Cold',
      bookings: [booking._id],
      leadScore: booking.score || 0,
    });

    await contact.save();
    console.log(`✅ Contact created from booking: ${contact._id}`);
    return contact;
  } catch (error) {
    console.error('Error converting booking to contact:', error);
    throw error;
  }
};
