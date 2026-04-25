import Contact from '../models/Contact.js';
import Deal from '../models/Deal.js';
import Property from '../models/Property.js';
import SiteVisit from '../models/SiteVisit.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { sendPaginatedSuccess, sendSuccess } from '../utils/response.js';
import {
  assertCompanyMemberAccess,
  assertTenantAccess,
  assertValidObjectId,
  buildTenantQuery,
  resolveActorId,
} from '../utils/tenant.js';

const serializeVisit = (visit) => ({
  ...visit,
  date: visit.visitDate,
  property: visit.propertyId?.title || visit.propertyTitle,
  client:
    visit.contactId?.fullName ||
    [visit.contactId?.firstName, visit.contactId?.lastName].filter(Boolean).join(' '),
  agent: visit.assignedEmployee?.name,
  time: visit.visitTime,
});

const ensureVisitRelations = async ({ dealId, contactId, propertyId, assignedEmployee, companyId }) => {
  assertValidObjectId(dealId, 'dealId');
  assertValidObjectId(contactId, 'contactId');
  assertValidObjectId(propertyId, 'propertyId');
  assertValidObjectId(assignedEmployee, 'assignedEmployee');

  const [deal, contact, property, employee] = await Promise.all([
    Deal.findById(dealId),
    Contact.findById(contactId),
    Property.findById(propertyId),
    User.findById(assignedEmployee),
  ]);

  assertTenantAccess(deal, companyId, 'Deal access denied');
  assertTenantAccess(contact, companyId, 'Contact access denied');
  assertTenantAccess(property, companyId, 'Property access denied');
  assertCompanyMemberAccess(employee, companyId, ['employee'], 'Assigned employee access denied');

  return { deal, contact, property, employee };
};

export const scheduleSiteVisit = async (req, res, next) => {
  try {
    const {
      visitTitle,
      dealId,
      contactId,
      propertyId,
      assignedEmployee,
      visitDate,
      visitTime,
      duration,
      preVisitNotes,
    } = req.body;

    if (!visitTitle || !dealId || !contactId || !propertyId || !assignedEmployee || !visitDate) {
      return res.status(400).json({
        message:
          'Missing required fields: visitTitle, dealId, contactId, propertyId, assignedEmployee, visitDate',
      });
    }

    const { deal } = await ensureVisitRelations({
      dealId,
      contactId,
      propertyId,
      assignedEmployee,
      companyId: req.companyId,
    });

    const siteVisit = new SiteVisit({
      visitTitle,
      dealId,
      contactId,
      propertyId,
      assignedEmployee,
      visitDate: new Date(visitDate),
      visitTime,
      duration: duration || 60,
      companyId: req.companyId,
      status: 'Scheduled',
      preVisitNotes,
    });

    await siteVisit.save();

    // CREATE NOTIFICATION for the assigned employee
    await Notification.createNotification({
      userId: assignedEmployee,
      companyId: req.companyId,
      type: 'visit_scheduled',
      title: 'Site Visit Scheduled',
      message: `You have a new site visit scheduled for ${visitTitle} on ${visitDate}.`,
      actionUrl: `/admin/visits/${siteVisit._id}`,
      priority: 'normal',
    });

    if (deal.dealStage !== 'Visit') {
      await deal.updateStage('Visit', resolveActorId(req));
    }

    const populatedVisit = await SiteVisit.findById(siteVisit._id)
      .populate('dealId', 'dealName dealValue dealStage')
      .populate('contactId', 'firstName lastName email phone')
      .populate('propertyId', 'title location')
      .populate('assignedEmployee', 'name email');

    return res.status(201).json({
      message: 'Site visit scheduled successfully',
      siteVisit: serializeVisit(populatedVisit.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const getAllSiteVisits = async (req, res, next) => {
  try {
    const { status, assignedEmployee, fromDate, toDate, page = 1, limit = 20 } = req.query;

    const query = buildTenantQuery(req.companyId);
    if (status) query.status = status;
    if (assignedEmployee) query.assignedEmployee = assignedEmployee;
    if (fromDate || toDate) {
      query.visitDate = {};
      if (fromDate) query.visitDate.$gte = new Date(fromDate);
      if (toDate) query.visitDate.$lte = new Date(toDate);
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [visits, total] = await Promise.all([
      SiteVisit.find(query)
        .populate('dealId', 'dealName dealValue dealStage')
        .populate('contactId', 'firstName lastName email phone')
        .populate('propertyId', 'title location')
        .populate('assignedEmployee', 'name email')
        .sort({ visitDate: 1 })
        .skip(skip)
        .limit(limitNum),
      SiteVisit.countDocuments(query),
    ]);

    return sendPaginatedSuccess(
      res,
      visits.map((visit) => serializeVisit(visit.toObject())),
      total,
      pageNum,
      limitNum,
      'Site visits retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

export const getSiteVisitById = async (req, res, next) => {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'site visit id');

    const visit = await SiteVisit.findById(id)
      .populate('dealId')
      .populate('contactId')
      .populate('propertyId')
      .populate('assignedEmployee', 'name email phone');

    assertTenantAccess(visit, req.companyId, 'Access denied');

    return sendSuccess(res, 200, 'Site visit retrieved successfully', {
      visit: serializeVisit(visit.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const completeSiteVisit = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { clientInterest, clientFeedback, propertyCondition, notes, outcome, nextSteps } =
      req.body;

    const visit = await SiteVisit.findById(id);
    assertTenantAccess(visit, req.companyId, 'Access denied');

    visit.feedback = {
      clientInterest,
      clientFeedback,
      propertyCondition,
      notes,
      nextSteps,
    };
    visit.outcome = outcome;
    visit.status = 'Completed';
    visit.actualCompletionTime = new Date();
    visit.postVisitNotes = notes;
    await visit.save();

    const deal = await Deal.findById(visit.dealId);
    if (deal && outcome === 'Interested') {
      await deal.updateStage('Negotiation', resolveActorId(req));
      deal.lastInteractionAt = new Date();
      await deal.save();
    }

    const completedVisit = await SiteVisit.findById(id)
      .populate('dealId')
      .populate('contactId')
      .populate('propertyId')
      .populate('assignedEmployee', 'name email');

    return sendSuccess(res, 200, 'Site visit completed successfully', {
      visit: serializeVisit(completedVisit.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const updateSiteVisit = async (req, res, next) => {
  try {
    const { id } = req.params;
    const visit = await SiteVisit.findById(id);
    assertTenantAccess(visit, req.companyId, 'Access denied');

    if (visit.status !== 'Scheduled') {
      return res.status(400).json({ message: 'Can only update scheduled visits' });
    }

    const allowedFields = ['visitTitle', 'visitDate', 'visitTime', 'duration', 'preVisitNotes'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        visit[field] = req.body[field];
      }
    }

    await visit.save();

    const updated = await SiteVisit.findById(id)
      .populate('dealId')
      .populate('contactId')
      .populate('propertyId')
      .populate('assignedEmployee', 'name email');

    return sendSuccess(res, 200, 'Site visit updated successfully', {
      visit: serializeVisit(updated.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const cancelSiteVisit = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const visit = await SiteVisit.findById(id);
    assertTenantAccess(visit, req.companyId, 'Access denied');

    visit.status = 'Cancelled';
    if (reason) {
      visit.postVisitNotes = `Cancelled: ${reason}`;
    }
    await visit.save();

    return sendSuccess(res, 200, 'Site visit cancelled successfully', {
      visit: serializeVisit(visit.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const getEmployeeSchedule = async (req, res, next) => {
  try {
    const employeeId = req.query.employeeId || req.params.employeeId;
    const { fromDate, toDate } = req.query;

    if (!employeeId) {
      return res.status(400).json({ message: 'employeeId is required' });
    }

    const query = buildTenantQuery(req.companyId, {
      assignedEmployee: employeeId,
      status: 'Scheduled',
    });

    if (fromDate || toDate) {
      query.visitDate = {};
      if (fromDate) query.visitDate.$gte = new Date(fromDate);
      if (toDate) query.visitDate.$lte = new Date(toDate);
    }

    const visits = await SiteVisit.find(query)
      .populate('dealId', 'dealName')
      .populate('contactId', 'firstName lastName')
      .populate('propertyId', 'title location')
      .sort({ visitDate: 1 });

    return sendSuccess(res, 200, 'Employee schedule retrieved successfully', {
      count: visits.length,
      visits: visits.map((visit) => serializeVisit(visit.toObject())),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSiteVisit = async (req, res, next) => {
  try {
    const { id } = req.params;
    const visit = await SiteVisit.findById(id);
    assertTenantAccess(visit, req.companyId, 'Access denied');

    await SiteVisit.findByIdAndDelete(id);
    return sendSuccess(res, 200, 'Site visit deleted successfully');
  } catch (error) {
    next(error);
  }
};

export default {
  scheduleSiteVisit,
  getAllSiteVisits,
  getSiteVisitById,
  completeSiteVisit,
  updateSiteVisit,
  cancelSiteVisit,
  getEmployeeSchedule,
  deleteSiteVisit,
};
