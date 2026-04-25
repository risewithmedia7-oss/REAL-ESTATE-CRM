import Lead from '../models/Lead.js';
import Booking from '../models/Booking.js';
import Contact from '../models/Contact.js';
import Property from '../models/Property.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { processAutomation } from '../utils/automationEngine.js';
import { sendPaginatedSuccess, sendSuccess, sendError } from '../utils/response.js';
import {
  assertCompanyMemberAccess,
  assertTenantAccess,
  assertValidObjectId,
  buildTenantQuery,
} from '../utils/tenant.js';

// ════════════════════════════════════════════════════════════
// CREATE LEAD (from Booking)
// ════════════════════════════════════════════════════════════
export const createLeadFromBooking = async (req, res, next) => {
  try {
    const { bookingId, propertyId, assignedTo } = req.body;

    // Validation
    if (!bookingId || !propertyId) {
      return sendError(res, 400, 'Missing required fields: bookingId, propertyId');
    }

    assertValidObjectId(bookingId, 'bookingId');
    assertValidObjectId(propertyId, 'propertyId');

    // Verify booking & property belong to company
    const booking = await Booking.findById(bookingId);
    if (!booking || booking.companyId?.toString() !== req.companyId.toString()) {
      return sendError(res, 404, 'Booking not found or access denied');
    }

    const property = await Property.findById(propertyId);
    if (!property || property.companyId?.toString() !== req.companyId.toString()) {
      return sendError(res, 404, 'Property not found or access denied');
    }

    // Optional: validate assigned employee
    if (assignedTo) {
      assertValidObjectId(assignedTo, 'assignedTo');
      const employee = await User.findById(assignedTo);
      assertCompanyMemberAccess(employee, req.companyId, ['employee'], 'Employee not found');
    }

    // Create lead
    const lead = new Lead({
      companyId: req.companyId,
      bookingId,
      propertyId,
      leadName: booking.userName,
      leadEmail: booking.userEmail,
      leadPhone: booking.userPhone,
      leadSource: 'Website', // From booking
      assignedTo: assignedTo || null,
      leadScore: booking.score || 0,
      priority: booking.priority || 'Cold',
    });

    await lead.save();

    // Update booking to reference lead
    booking.leadId = lead._id;
    await booking.save();

    // CREATE NOTIFICATION for Admin/Assigned Employee
    await Notification.createNotification({
      userId: assignedTo || req.user.id,
      companyId: req.companyId,
      type: 'booking_created',
      title: 'New Lead Generated',
      message: `A new lead "${lead.leadName}" has been generated from a booking.`,
      actionUrl: `/admin/leads/${lead._id}`,
      priority: lead.priority === 'Hot' ? 'high' : 'normal',
    });

    // ⚡ TRIGGER AUTOMATION
    void processAutomation('new_lead', lead);

    const populated = await Lead.findById(lead._id)
      .populate('bookingId', 'propertyTitle status date')
      .populate('propertyId', 'title price location')
      .populate('assignedTo', 'name email');

    return sendSuccess(res, 201, 'Lead created from booking', populated);
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// CREATE LEAD (MANUAL)
// ════════════════════════════════════════════════════════════
export const createLead = async (req, res, next) => {
  try {
    const { leadName, leadEmail, leadPhone, propertyId, leadSource, assignedTo, budget, timeline } =
      req.body;

    // Validation
    if (!leadName || !leadEmail || !leadPhone) {
      return sendError(res, 400, 'Missing required fields: leadName, leadEmail, leadPhone');
    }

    // Verify property belongs to company if provided
    if (propertyId) {
      const property = await Property.findById(propertyId);
      if (!property || property.companyId?.toString() !== req.companyId.toString()) {
        return sendError(res, 404, 'Property not found or access denied');
      }
    }

    // Verify employee if assigned
    if (assignedTo) {
      assertValidObjectId(assignedTo, 'assignedTo');
      const employee = await User.findById(assignedTo);
      assertCompanyMemberAccess(employee, req.companyId, ['employee'], 'Employee not found');
    }

    // Create lead
    const lead = new Lead({
      companyId: req.companyId,
      propertyId,
      leadName,
      leadEmail: leadEmail.toLowerCase(),
      leadPhone,
      leadSource: leadSource || 'Other',
      assignedTo: assignedTo || null,
      budget,
      timeline,
      leadScore: 30, // Default score for manual lead
      priority: req.body.priority || 'Warm',
      leadStage: req.body.leadStage || 'Initial Interest',
    });

    await lead.save();

    // CREATE NOTIFICATION for Assigned Employee
    if (assignedTo) {
      await Notification.createNotification({
        userId: assignedTo,
        companyId: req.companyId,
        type: 'contact_created',
        title: 'New Lead Assigned',
        message: `You have been assigned a new lead: ${lead.leadName}`,
        actionUrl: `/admin/leads/${lead._id}`,
        priority: 'normal',
      });
    }

    // ⚡ TRIGGER AUTOMATION
    void processAutomation('new_lead', lead);

    const populated = await Lead.findById(lead._id)
      .populate('propertyId', 'title price location')
      .populate('assignedTo', 'name email');

    return sendSuccess(res, 201, 'Lead created successfully', populated);
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// GET ALL LEADS (with filters)
// ════════════════════════════════════════════════════════════
export const getAllLeads = async (req, res, next) => {
  try {
    const {
      status = 'Active',
      stage,
      priority,
      assignedTo,
      source,
      outcome,
      page = 1,
      limit = 20,
      search,
      sortBy = '-createdAt',
    } = req.query;

    const query = buildTenantQuery(req.companyId);

    if (status) query.leadStatus = status;
    if (stage) query.leadStage = stage;
    if (priority) query.priority = priority;
    if (source) query.leadSource = source;
    if (outcome) query.outcome = outcome;

    if (assignedTo) {
      assertValidObjectId(assignedTo, 'assignedTo');
      query.assignedTo = assignedTo;
    }

    if (search) {
      query.$or = [
        { leadName: { $regex: search, $options: 'i' } },
        { leadEmail: { $regex: search, $options: 'i' } },
        { leadPhone: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const leads = await Lead.find(query)
      .populate('bookingId', 'propertyTitle status date')
      .populate('propertyId', 'title price location')
      .populate('contactId', 'firstName lastName email phone')
      .populate('assignedTo', 'name email')
      .populate('dealId', 'dealName dealValue dealStage')
      .sort(sortBy)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Lead.countDocuments(query);

    return sendPaginatedSuccess(res, leads, total, page, limit, 'Leads retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// GET LEAD BY ID
// ════════════════════════════════════════════════════════════
export const getLeadById = async (req, res, next) => {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'id');

    const lead = await Lead.findById(id)
      .populate('bookingId')
      .populate('propertyId')
      .populate('contactId')
      .populate('assignedTo')
      .populate('dealId')
      .populate('siteVisits')
      .populate('tasks');

    assertTenantAccess(lead, req.companyId, 'Lead not found or access denied');

    return sendSuccess(res, 200, 'Lead retrieved', lead);
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// UPDATE LEAD
// ════════════════════════════════════════════════════════════
export const updateLead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { leadStatus, leadStage, assignedTo, budget, timeline, notes, tags, ...otherUpdates } =
      req.body;

    assertValidObjectId(id, 'id');

    const lead = await Lead.findById(id);
    assertTenantAccess(lead, req.companyId, 'Lead not found or access denied');

    // Verify assigned employee if changing
    if (assignedTo) {
      assertValidObjectId(assignedTo, 'assignedTo');
      const employee = await User.findById(assignedTo);
      assertCompanyMemberAccess(employee, req.companyId, ['employee'], 'Employee not found');
      lead.assignedTo = assignedTo;
    }

    // Update allowed fields
    if (leadStatus) lead.leadStatus = leadStatus;
    if (leadStage) {
      await lead.updateStage(leadStage);
    }
    if (budget) lead.budget = budget;
    if (timeline) lead.timeline = timeline;
    if (notes) lead.notes = notes;
    if (tags) lead.tags = tags;

    // Update other fields
    Object.assign(lead, otherUpdates);

    await lead.save();

    // ⚡ TRIGGER AUTOMATION
    void processAutomation('status_change', lead);

    const updated = await Lead.findById(id)
      .populate('propertyId', 'title price')
      .populate('assignedTo', 'name email')
      .populate('dealId', 'dealName dealValue');

    return sendSuccess(res, 200, 'Lead updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// UPDATE LEAD STAGE
// ════════════════════════════════════════════════════════════
export const updateLeadStage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { leadStage } = req.body;

    if (!leadStage) {
      return sendError(res, 400, 'leadStage is required');
    }

    assertValidObjectId(id, 'id');

    const lead = await Lead.findById(id);
    assertTenantAccess(lead, req.companyId, 'Lead not found or access denied');

    await lead.updateStage(leadStage);

    // ⚡ TRIGGER AUTOMATION
    void processAutomation('status_change', lead);

    const updated = await Lead.findById(id).populate('assignedTo', 'name email');

    return sendSuccess(res, 200, 'Lead stage updated', updated);
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// QUALIFY LEAD
// ════════════════════════════════════════════════════════════
export const qualifyLead = async (req, res, next) => {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'id');

    const lead = await Lead.findById(id);
    assertTenantAccess(lead, req.companyId, 'Lead not found or access denied');

    await lead.qualify(req.user.userId || req.user.id);

    const updated = await Lead.findById(id).populate('qualifiedBy', 'name email');

    return sendSuccess(res, 200, 'Lead qualified successfully', updated);
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// MARK LEAD AS LOST
// ════════════════════════════════════════════════════════════
export const markLeadAsLost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    assertValidObjectId(id, 'id');

    const lead = await Lead.findById(id);
    assertTenantAccess(lead, req.companyId, 'Lead not found or access denied');

    await lead.markAsLost(reason || 'No reason provided');

    const updated = await Lead.findById(id);

    return sendSuccess(res, 200, 'Lead marked as lost', updated);
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// RECORD INTERACTION
// ════════════════════════════════════════════════════════════
export const recordInteraction = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { type, notes } = req.body;

    if (!type) {
      return sendError(res, 400, 'Interaction type is required (call, email, visit, etc)');
    }

    assertValidObjectId(id, 'id');

    const lead = await Lead.findById(id);
    assertTenantAccess(lead, req.companyId, 'Lead not found or access denied');

    await lead.recordInteraction(type, { notes });

    const updated = await Lead.findById(id)
      .populate('assignedTo', 'name email')
      .populate('propertyId', 'title');

    return sendSuccess(res, 200, 'Interaction recorded', updated);
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// ASSIGN LEAD TO EMPLOYEE
// ════════════════════════════════════════════════════════════
export const assignLead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { employeeId } = req.body;

    if (!employeeId) {
      return sendError(res, 400, 'employeeId is required');
    }

    assertValidObjectId(id, 'id');
    assertValidObjectId(employeeId, 'employeeId');

    const lead = await Lead.findById(id);
    assertTenantAccess(lead, req.companyId, 'Lead not found or access denied');

    const employee = await User.findById(employeeId);
    assertCompanyMemberAccess(employee, req.companyId, ['employee'], 'Employee not found');

    lead.assignedTo = employeeId;
    await lead.save();

    const updated = await Lead.findById(id)
      .populate('assignedTo', 'name email')
      .populate('propertyId', 'title');

    return sendSuccess(res, 200, 'Lead assigned successfully', updated);
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// GET LEADS BY PIPELINE STAGE
// ════════════════════════════════════════════════════════════
export const getLeadsByStage = async (req, res, next) => {
  try {
    const query = buildTenantQuery(req.companyId, { leadStatus: 'Active' });

    const stages = ['Initial Interest', 'Contacted', 'Site Visit Scheduled', 'Site Visit Completed', 'Negotiation', 'Deal Created', 'Closed'];

    const leadsWithStages = await Promise.all(
      stages.map(async (stage) => ({
        stage,
        leads: await Lead.find({ ...query, leadStage: stage })
          .populate('propertyId', 'title price')
          .populate('assignedTo', 'name email')
          .select('-__v'),
        count: await Lead.countDocuments({ ...query, leadStage: stage }),
      }))
    );

    return sendSuccess(res, 200, 'Leads by stage', leadsWithStages);
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// DELETE LEAD
// ════════════════════════════════════════════════════════════
export const deleteLead = async (req, res, next) => {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'id');

    const lead = await Lead.findById(id);
    assertTenantAccess(lead, req.companyId, 'Lead not found or access denied');

    // Cannot delete if already converted to deal
    if (lead.dealId) {
      return sendError(res, 400, 'Cannot delete lead that has been converted to a deal');
    }

    await Lead.findByIdAndDelete(id);

    return sendSuccess(res, 200, 'Lead deleted successfully');
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// GET TOP LEADS BY SCORE
// ════════════════════════════════════════════════════════════
export const getTopLeads = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const leads = await Lead.find(buildTenantQuery(req.companyId, { outcome: 'Pending' }))
      .populate('propertyId', 'title price')
      .populate('assignedTo', 'name email')
      .sort('-leadScore')
      .limit(parseInt(limit));

    return sendSuccess(res, 200, 'Top leads', leads);
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// ADD CALL LOG
// ════════════════════════════════════════════════════════════
export const addCallLog = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { outcome, notes, nextFollowUpDate, duration } = req.body;

    if (!outcome) return sendError(res, 400, 'outcome is required');

    assertValidObjectId(id, 'id');
    const lead = await Lead.findById(id);
    assertTenantAccess(lead, req.companyId, 'Lead not found or access denied');

    const callerName = req.user?.name || req.user?.email || 'Admin';

    const callEntry = {
      createdBy: req.user.userId || req.user.id,
      createdByName: callerName,
      outcome,
      notes,
      nextFollowUpDate: nextFollowUpDate ? new Date(nextFollowUpDate) : undefined,
      duration,
      createdAt: new Date(),
    };

    const activityEntry = {
      type: 'call',
      description: `Call logged — Outcome: ${outcome}${notes ? '. ' + notes : ''}`,
      createdBy: req.user.userId || req.user.id,
      createdByName: callerName,
      metadata: { outcome, nextFollowUpDate, duration },
      createdAt: new Date(),
    };

    lead.callLogs.push(callEntry);
    lead.activityLog.push(activityEntry);
    lead.lastInteractionAt = new Date();
    lead.lastInteractionType = 'call';

    if (nextFollowUpDate) {
      lead.nextFollowUpDate = new Date(nextFollowUpDate);
      lead.followUpPending = true;
    }

    // Auto-advance stage if still at Initial Interest
    if (lead.leadStage === 'Initial Interest') {
      lead.leadStage = 'Contacted';
      lead.activityLog.push({
        type: 'stage_change',
        description: 'Stage advanced to Contacted (auto)',
        createdByName: 'System',
        createdAt: new Date(),
      });
    }

    await lead.save();

    const updated = await Lead.findById(id)
      .populate('propertyId', 'title price')
      .populate('assignedTo', 'name email');

    return sendSuccess(res, 201, 'Call log added', updated);
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// ADD NOTE
// ════════════════════════════════════════════════════════════
export const addNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    if (!notes) return sendError(res, 400, 'notes is required');

    assertValidObjectId(id, 'id');
    const lead = await Lead.findById(id);
    assertTenantAccess(lead, req.companyId, 'Lead not found or access denied');

    const authorName = req.user?.name || req.user?.email || 'Admin';

    lead.activityLog.push({
      type: 'note',
      description: notes,
      createdBy: req.user.userId || req.user.id,
      createdByName: authorName,
      createdAt: new Date(),
    });

    lead.notes = notes; // Update latest note
    lead.lastInteractionAt = new Date();
    await lead.save();

    const updated = await Lead.findById(id)
      .populate('propertyId', 'title')
      .populate('assignedTo', 'name email');

    return sendSuccess(res, 201, 'Note added', updated);
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// CONVERT LEAD → DEAL
// ════════════════════════════════════════════════════════════
export const convertLeadToDeal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { dealName, dealValue, commissionPercent, assignedTo: dealAssignedTo } = req.body;

    assertValidObjectId(id, 'id');
    const lead = await Lead.findById(id);
    assertTenantAccess(lead, req.companyId, 'Lead not found or access denied');

    if (lead.dealId) return sendError(res, 400, 'Lead already converted to a deal');

    // 1. Ensure a Contact exists for this lead
    let contact = await Contact.findOne({ email: lead.leadEmail, companyId: req.companyId });
    if (!contact) {
      contact = new Contact({
        companyId: req.companyId,
        firstName: lead.leadName.split(' ')[0],
        lastName: lead.leadName.split(' ').slice(1).join(' ') || 'Lead',
        email: lead.leadEmail,
        phone: lead.leadPhone,
        leadSource: lead.leadSource || 'Lead Conversion',
        assignedTo: lead.assignedTo || req.user.id,
      });
      await contact.save();
    }

    // 2. Create the Deal
    // Dynamically import Deal to avoid circular deps
    const Deal = (await import('../models/Deal.js')).default;

    const deal = new Deal({
      companyId: req.companyId,
      leadId: lead._id,
      propertyId: lead.propertyId,
      contactId: contact._id,
      dealName: dealName || `Deal — ${lead.leadName}`,
      dealValue: dealValue || lead.budget || 0,
      commissionPercentage: commissionPercent || 5, // Default as per model
      assignedTo: dealAssignedTo || lead.assignedTo || req.user.id,
      dealStage: 'New',
      dealStatus: 'Active',
      source: lead.leadSource === 'Website' ? 'Website' : 'Other',
    });

    await deal.save();

    // 3. Mark lead as converted
    lead.dealId = deal._id;
    lead.contactId = contact._id;
    lead.leadStatus = 'Converted';
    lead.leadStage = 'Deal Created';
    lead.outcome = 'Won';
    lead.closedDate = new Date();
    lead.activityLog.push({
      type: 'deal_created',
      description: `Converted to Deal: ${deal.dealName}`,
      createdByName: req.user?.name || 'Admin',
      metadata: { dealId: deal._id, dealValue: deal.dealValue },
      createdAt: new Date(),
    });
    await lead.save();

    // CREATE NOTIFICATION for the deal owner
    await Notification.createNotification({
      userId: deal.assignedTo || req.user.id,
      companyId: req.companyId,
      type: 'deal_created',
      title: 'Deal Won!',
      message: `Lead ${lead.leadName} has been converted to a Deal: ${deal.dealName}.`,
      actionUrl: `/admin/deals/${deal._id}`,
      priority: 'high',
    });

    return sendSuccess(res, 201, 'Lead converted to deal', { deal, lead });
  } catch (error) {
    next(error);
  }
};

