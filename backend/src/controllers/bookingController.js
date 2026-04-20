import Booking from '../models/Booking.js';
import Property from '../models/Property.js';
import User from '../models/User.js';
import mongoose from 'mongoose';
import { calculateLeadScore, determinePriority, executeAutomationRules, convertBookingToContact } from '../services/automationService.js';
import { checkCompanyAccess } from '../middleware/auth.js';
import { sendPaginatedSuccess } from '../utils/response.js';
import { notifyUser } from '../services/notificationService.js';

/**
 * CREATE BOOKING (Multi-Tenant: auto-assign companyId)
 */
export const createBooking = async (req, res) => {
  try {
    const { propertyId, date, timeSlot } = req.body;

    if (!propertyId || !date || !timeSlot) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    if (!mongoose.Types.ObjectId.isValid(propertyId)) {
      return res.status(400).json({ message: 'Invalid property id' });
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // IMPORTANT: Verify property belongs to user's company
    if (req.companyId && !checkCompanyAccess(property, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Property does not belong to your company' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const booking = new Booking({
      propertyId,
      propertyTitle: property.title,
      propertyPhone: property.phone,
      userName: user.name,
      userEmail: user.email,
      userPhone: user.phone,
      date: new Date(date),
      timeSlot,
      // IMPORTANT: Use property's company, not user's company
      // This ensures the booking is tracked by the property's owner (company)
      companyId: property.companyId || req.companyId || null,
    });

    // Calculate initial score and priority
    booking.score = calculateLeadScore(booking);
    booking.priority = determinePriority(booking.score);

    await booking.save();
    user.inquiries.push(booking._id);
    await user.save();

    // Auto-convert booking to contact (lead) in CRM system
    if (booking.companyId) {
      try {
        await convertBookingToContact(booking, booking.companyId);
      } catch (error) {
        console.error('Error converting booking to contact:', error);
        // Don't fail the booking creation if contact conversion fails
      }
    }

    // Trigger automation rules for new lead
    await executeAutomationRules(booking, 'new_lead');

    // NOTIFY COMPANY ADMIN/OWNER ABOUT NEW BOOKING
    if (booking.companyId) {
      try {
        // Find all company admins
        const companyAdmins = await User.find({
          companyId: booking.companyId,
          role: 'company-admin',
          isActive: true,
        }).select('_id email name');

        // Send notification to each admin
        if (companyAdmins.length > 0) {
          for (const admin of companyAdmins) {
            await notifyUser(admin._id, {
              userId: admin._id,
              companyId: booking.companyId,
              type: 'booking_created',
              title: 'New Booking Received',
              message: `${booking.userName} has booked a call for ${booking.propertyTitle} on ${new Date(booking.date).toLocaleDateString()} at ${booking.timeSlot}`,
              relatedId: booking._id,
              relatedEntity: 'Booking',
              actionUrl: '/admin/bookings',
              priority: 'high',
            });
          }
        }

        // Also notify super-admin if they exist
        const superAdmins = await User.find({
          companyId: booking.companyId,
          role: 'super-admin',
          isActive: true,
        }).select('_id email name');

        if (superAdmins.length > 0) {
          for (const superAdmin of superAdmins) {
            await notifyUser(superAdmin._id, {
              userId: superAdmin._id,
              companyId: booking.companyId,
              type: 'booking_created',
              title: 'New Booking Received',
              message: `${booking.userName} has booked a call for ${booking.propertyTitle} on ${new Date(booking.date).toLocaleDateString()} at ${booking.timeSlot}`,
              relatedId: booking._id,
              relatedEntity: 'Booking',
              actionUrl: '/admin/bookings',
              priority: 'high',
            });
          }
        }

        console.log(`✅ Booking notification sent to ${companyAdmins.length + superAdmins.length} admins`);
      } catch (notificationError) {
        console.error('Error sending booking notification:', notificationError);
        // Don't fail the booking if notification fails
      }
    }

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET BOOKINGS BY PROPERTY (Multi-Tenant: filter by companyId)
 */
export const getBookingsByProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const query = { propertyId };

    if (req.companyId) {
      query.companyId = req.companyId;
    }

    const bookings = await Booking.find(query).populate('propertyId');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET ALL BOOKINGS (Multi-Tenant: filter by companyId)
 */
export const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const query = {};

    if (req.companyId) {
      query.companyId = req.companyId;
    }

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { userName: { $regex: search, $options: 'i' } },
        { userEmail: { $regex: search, $options: 'i' } },
        { userPhone: { $regex: search, $options: 'i' } },
        { propertyTitle: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('propertyId')
        .populate('calledBy', 'email name')
        .populate('assignedTo', 'email name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Booking.countDocuments(query),
    ]);

    return sendPaginatedSuccess(
      res,
      bookings,
      total,
      pageNum,
      limitNum,
      'Bookings retrieved successfully'
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET BOOKING BY ID (Multi-Tenant: verify access)
 */
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('propertyId')
      .populate('calledBy', 'email name');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(booking, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Booking does not belong to your company' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * UPDATE BOOKING STATUS (Multi-Tenant: verify access)
 */
export const updateBookingStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const bookingId = req.params.id;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(booking, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Booking does not belong to your company' });
    }

    // RBAC: Only assigned employee, admin, or original caller can update
    const isAssignedEmployee = booking.assignedTo?.toString() === req.user.id;
    const isAdmin = req.user.type === 'admin';
    const isCaller = booking.calledBy?.toString() === req.user.id;

    if (!isAdmin && !isAssignedEmployee && !isCaller) {
      return res.status(403).json({ message: 'You do not have permission to update this booking' });
    }

    const oldStatus = booking.status;

    // Update fields
    if (status) booking.status = status;
    if (notes !== undefined) booking.notes = notes;

    // Recalculate score and priority
    booking.score = calculateLeadScore(booking);
    booking.priority = determinePriority(booking.score);

    await booking.save();

    const updatedBooking = await Booking.findById(bookingId)
      .populate('propertyId')
      .populate('calledBy', 'email name')
      .populate('assignedTo', 'email name');

    // Trigger automation rules if status changed
    if (oldStatus !== status) {
      await executeAutomationRules(booking, 'status_change', status);
    }

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * MARK AS CALLED BY ADMIN (Multi-Tenant: verify access)
 */
export const markAsCalledByAdmin = async (req, res) => {
  try {
    const { notes } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(booking, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Booking does not belong to your company' });
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      {
        status: 'Confirmed',
        calledBy: req.admin.id,
        calledAt: new Date(),
        notes,
      },
      { new: true }
    ).populate('calledBy', 'email name');

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET BOOKINGS FOR TODAY (Multi-Tenant: filter by companyId)
 */
export const getBookingsForToday = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const query = {
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ['Pending', 'Confirmed'] },
    };

    if (req.companyId) {
      query.companyId = req.companyId;
    }

    const bookings = await Booking.find(query)
      .populate('propertyId')
      .sort({ date: 1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * ASSIGN BOOKING TO EMPLOYEE (Multi-Tenant: verify access)
 */
export const assignBookingToEmployee = async (req, res) => {
  try {
    const { employeeId } = req.body;
    const bookingId = req.params.id;

    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID required' });
    }

    // Verify employee exists and is an employee
    const employee = await User.findById(employeeId);
    if (!employee || employee.role !== 'employee') {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // IMPORTANT: Verify employee belongs to same company
    if (req.companyId && !checkCompanyAccess(employee, req.companyId)) {
      return res.status(403).json({ message: 'Employee does not belong to your company' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // IMPORTANT: Verify booking belongs to same company
    if (req.companyId && !checkCompanyAccess(booking, req.companyId)) {
      return res.status(403).json({ message: 'Booking does not belong to your company' });
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      bookingId,
      { assignedTo: employeeId },
      { new: true }
    ).populate('propertyId').populate('assignedTo', 'email name').populate('calledBy', 'email name');

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET ASSIGNED BOOKINGS (Multi-Tenant: filter by companyId)
 */
export const getAssignedBookings = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const query = { assignedTo: employeeId };

    if (req.companyId) {
      query.companyId = req.companyId;
    }

    const bookings = await Booking.find(query)
      .populate('propertyId')
      .populate('calledBy', 'email name')
      .populate('assignedTo', 'email name')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET BOOKING WITH ASSIGNMENT (Multi-Tenant: verify access)
 */
export const getBookingWithAssignment = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('propertyId')
      .populate('calledBy', 'email name')
      .populate('assignedTo', 'email name');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(booking, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Booking does not belong to your company' });
    }

    // Employee can only view their assigned bookings or if admin
    const isAssignedEmployee = booking.assignedTo?._id?.toString() === req.user.id;
    const isAdmin = req.user.type === 'admin';

    if (!isAdmin && !isAssignedEmployee) {
      return res.status(403).json({ message: 'You do not have permission to view this booking' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * SET FOLLOW-UP DATE (Multi-Tenant: verify access)
 */
export const setFollowUpDate = async (req, res) => {
  try {
    const { nextFollowUpDate } = req.body;
    const bookingId = req.params.id;

    if (!nextFollowUpDate) {
      return res.status(400).json({ message: 'Follow-up date is required' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(booking, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Booking does not belong to your company' });
    }

    // Check permission
    const isAssignedEmployee = booking.assignedTo?.toString() === req.user.id;
    const isAdmin = req.user.type === 'admin';

    if (!isAdmin && !isAssignedEmployee) {
      return res.status(403).json({ message: 'You do not have permission to update this booking' });
    }

    booking.nextFollowUpDate = new Date(nextFollowUpDate);
    booking.reminderSent = false;
    await booking.save();

    const updatedBooking = await Booking.findById(bookingId)
      .populate('propertyId')
      .populate('assignedTo', 'email name');

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * BULK UPDATE BOOKINGS (Multi-Tenant: verify access for all bookings)
 */
export const bulkUpdateBookings = async (req, res) => {
  try {
    const { bookingIds, status, employeeId, priority } = req.body;

    if (!bookingIds || bookingIds.length === 0) {
      return res.status(400).json({ message: 'Booking IDs required' });
    }

    // IMPORTANT: Verify all bookings belong to user's company
    const bookings = await Booking.find({ 
      _id: { $in: bookingIds },
      companyId: req.companyId
    });
    
    if (bookings.length !== bookingIds.length) {
      return res.status(403).json({ message: 'One or more bookings do not belong to your company' });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (employeeId) updateData.assignedTo = employeeId;
    if (priority) updateData.priority = priority;

    const result = await Booking.updateMany(
      { 
        _id: { $in: bookingIds },
        companyId: req.companyId
      },
      updateData,
      { new: true }
    );

    res.json({
      message: `Updated ${result.modifiedCount} bookings`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
