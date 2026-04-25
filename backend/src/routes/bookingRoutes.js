import express from 'express';
import {
  createBooking,
  getBookingsByProperty,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  markAsCalledByAdmin,
  getBookingsForToday,
  assignBookingToEmployee,
  getAssignedBookings,
  getBookingWithAssignment,
  setFollowUpDate,
  bulkUpdateBookings,
} from '../controllers/bookingController.js';
import {
  authenticate,
  requireActiveCompany,
  requireAdmin,
  requireCompanyAccess,
  requireEmployee,
  requireUser,
} from '../middleware/auth.js';

const router = express.Router();

// ════════════════════════════════════════════════════════════
// CREATE BOOKING (User route - auto-assigned to their companyId)
// ════════════════════════════════════════════════════════════
// Create booking (Both public users and CRM staff can create)
router.post('/', authenticate, createBooking);

// ════════════════════════════════════════════════════════════
// GET BOOKINGS (Authenticated - filtered by companyId)
// ════════════════════════════════════════════════════════════
router.get('/property/:propertyId', authenticate, getBookingsByProperty);

// ════════════════════════════════════════════════════════════
// EMPLOYEE ROUTES
// ════════════════════════════════════════════════════════════
router.get(
  '/employee/assigned',
  authenticate,
  requireCompanyAccess,
  requireActiveCompany,
  requireEmployee,
  getAssignedBookings
);
router.get(
  '/employee/:id',
  authenticate,
  requireCompanyAccess,
  requireActiveCompany,
  requireEmployee,
  getBookingWithAssignment
);
router.put('/:id/followup', authenticate, requireCompanyAccess, requireActiveCompany, setFollowUpDate);

// ════════════════════════════════════════════════════════════
// ADMIN ROUTES
// ════════════════════════════════════════════════════════════
router.get('/', authenticate, requireCompanyAccess, requireActiveCompany, requireAdmin, getAllBookings);
router.get('/today/list', authenticate, requireCompanyAccess, requireActiveCompany, requireAdmin, getBookingsForToday);
router.get('/:id', authenticate, requireCompanyAccess, requireActiveCompany, requireAdmin, getBookingById);
router.put('/:id/status', authenticate, requireCompanyAccess, requireActiveCompany, updateBookingStatus);
router.put('/:id/called', authenticate, requireCompanyAccess, requireActiveCompany, requireAdmin, markAsCalledByAdmin);
router.put('/:id/assign', authenticate, requireCompanyAccess, requireActiveCompany, requireAdmin, assignBookingToEmployee);
router.post('/bulk/update', authenticate, requireCompanyAccess, requireActiveCompany, requireAdmin, bulkUpdateBookings);

export default router;
