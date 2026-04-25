import Booking from '../models/Booking.js';
import Commission from '../models/Commission.js';
import Deal from '../models/Deal.js';
import Lead from '../models/Lead.js';
import Property from '../models/Property.js';
import Contact from '../models/Contact.js';
import User from '../models/User.js';
import { DEAL_PIPELINE_STAGES } from '../constants/saas.js';
import { sendSuccess } from '../utils/response.js';
import { buildTenantQuery } from '../utils/tenant.js';

const buildDateRange = (startDate, endDate) => {
  if (!startDate && !endDate) {
    return null;
  }

  const range = {};
  if (startDate) range.$gte = new Date(startDate);
  if (endDate) range.$lte = new Date(endDate);
  return range;
};

const getDateBucketFormat = (period = 'month') => {
  if (period === 'year') return '%Y';
  if (period === 'quarter') return '%Y-%m';
  return '%Y-%m';
};

export const getAdminAnalytics = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const createdAt = buildDateRange(startDate, endDate);

    const bookingQuery = buildTenantQuery(req.companyId);
    const dealQuery = buildTenantQuery(req.companyId);
    const commissionQuery = buildTenantQuery(req.companyId, { status: 'Paid' });
    const propertyQuery = buildTenantQuery(req.companyId);
    const employeeQuery = buildTenantQuery(req.companyId, { role: 'employee', isActive: true });

    if (createdAt) {
      bookingQuery.createdAt = createdAt;
      dealQuery.createdAt = createdAt;
      commissionQuery.createdAt = createdAt;
      propertyQuery.createdAt = createdAt;
    }

    const [totalLeads, completedLeads, totalDeals, totalRevenue, properties, activeEmployees] =
      await Promise.all([
        Booking.countDocuments(bookingQuery),
        Booking.countDocuments({ ...bookingQuery, status: 'Completed' }),
        Deal.countDocuments(dealQuery),
        Commission.aggregate([
          { $match: commissionQuery },
          { $group: { _id: null, revenue: { $sum: '$netCommission' } } },
        ]),
        Property.countDocuments(propertyQuery),
        User.countDocuments(employeeQuery),
      ]);

    const [leadsByStatus, revenueByMonth, topProperties] = await Promise.all([
      Booking.aggregate([
        { $match: bookingQuery },
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $project: { _id: 0, status: '$_id', count: 1 } },
        { $sort: { status: 1 } },
      ]),
      Commission.aggregate([
        { $match: commissionQuery },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            revenue: { $sum: '$netCommission' },
          },
        },
        { $project: { _id: 0, month: '$_id', revenue: 1 } },
        { $sort: { month: 1 } },
      ]),
      Booking.aggregate([
        { $match: bookingQuery },
        { $group: { _id: '$propertyTitle', leads: { $sum: 1 } } },
        { $project: { _id: 0, title: '$_id', leads: 1 } },
        { $sort: { leads: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const conversionRate = totalLeads > 0 ? Number(((completedLeads / totalLeads) * 100).toFixed(2)) : 0;

    // ── Intelligence panels ──────────────────────────────────────────
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    const todayStart   = new Date(); todayStart.setHours(0,0,0,0);
    const todayEnd     = new Date(); todayEnd.setHours(23,59,59,999);

    const leadTenantQ = buildTenantQuery(req.companyId);

    const [leadsNeedingAction, hotLeads, todayFollowUps, pipelineValue] = await Promise.all([
      Lead.find({
        ...leadTenantQ,
        outcome: 'Pending',
        $or: [
          { lastInteractionAt: { $lt: threeDaysAgo } },
          { lastInteractionAt: { $exists: false } },
          { followUpPending: true },
        ],
      })
        .populate('propertyId', 'title')
        .populate('assignedTo', 'name')
        .select('leadName leadEmail priority leadStage lastInteractionAt followUpPending propertyId assignedTo')
        .sort({ priority: 1, lastInteractionAt: 1 })
        .limit(8),
      Lead.find({ ...leadTenantQ, priority: 'Hot', outcome: 'Pending' })
        .populate('propertyId', 'title price')
        .populate('assignedTo', 'name')
        .select('leadName leadEmail priority leadStage budget propertyId assignedTo createdAt')
        .sort('-leadScore')
        .limit(8),
      Lead.find({
        ...leadTenantQ,
        nextFollowUpDate: { $gte: todayStart, $lte: todayEnd },
      })
        .populate('propertyId', 'title')
        .populate('assignedTo', 'name')
        .select('leadName leadPhone priority leadStage nextFollowUpDate propertyId assignedTo')
        .sort('nextFollowUpDate')
        .limit(10),
      Deal.aggregate([
        { $match: { ...buildTenantQuery(req.companyId), dealStatus: { $nin: ['Won', 'Lost'] } } },
        { $group: { _id: null, total: { $sum: '$dealValue' } } },
      ]),
    ]);

    return res.json({
      totalLeads,
      totalDeals,
      totalRevenue: totalRevenue[0]?.revenue || 0,
      conversionRate,
      properties,
      activeEmployees,
      leadsByStatus,
      revenueByMonth,
      topProperties,
      // intelligence panels
      leadsNeedingAction,
      hotLeads,
      todayFollowUps,
      pipelineValue: pipelineValue[0]?.total || 0,
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardSummary = getAdminAnalytics;

export const getEmployeeAnalytics = async (req, res, next) => {
  try {
    const employeeId = req.user.id;
    const { startDate, endDate } = req.query;

    const createdAt = buildDateRange(startDate, endDate);
    const query = buildTenantQuery(req.companyId, { assignedTo: employeeId });
    if (createdAt) query.createdAt = createdAt;

    const [totalLeads, completedLeads, statusBreakdown, pendingFollowUps] = await Promise.all([
      Booking.countDocuments(query),
      Booking.countDocuments({ ...query, status: 'Completed' }),
      Booking.aggregate([
        { $match: query },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Booking.countDocuments({
        ...buildTenantQuery(req.companyId, { assignedTo: employeeId }),
        nextFollowUpDate: { $gte: new Date(), $lte: new Date(Date.now() + 7 * 86400000) },
      }),
    ]);

    const completionRate = totalLeads > 0 ? Number(((completedLeads / totalLeads) * 100).toFixed(2)) : 0;

    return sendSuccess(res, 200, 'Employee analytics retrieved successfully', {
      totalLeads,
      completedLeads,
      completionRate,
      statusBreakdown,
      pendingFollowUps,
    });
  } catch (error) {
    next(error);
  }
};

export const getFollowUpReminders = async (req, res, next) => {
  try {
    const employeeId = req.query.employeeId || req.user.id;

    const leads = await Booking.find({
      ...buildTenantQuery(req.companyId, {
        assignedTo: employeeId,
        status: { $in: ['Pending', 'Confirmed'] },
      }),
      nextFollowUpDate: { $lte: new Date() },
    })
      .select('userName userPhone propertyTitle nextFollowUpDate status')
      .sort({ nextFollowUpDate: 1 })
      .limit(50);

    return sendSuccess(res, 200, 'Follow-up reminders retrieved successfully', {
      count: leads.length,
      leads,
    });
  } catch (error) {
    next(error);
  }
};

export const getEmployeePerformanceMetrics = async (req, res, next) => {
  try {
    const employees = await User.find(
      buildTenantQuery(req.companyId, { role: 'employee', isActive: true })
    ).select('_id name email');

    const metrics = await Promise.all(
      employees.map(async (employee) => {
        const [totalLeads, completedLeads, totalDeals, paidRevenue] = await Promise.all([
          Booking.countDocuments(buildTenantQuery(req.companyId, { assignedTo: employee._id })),
          Booking.countDocuments(
            buildTenantQuery(req.companyId, { assignedTo: employee._id, status: 'Completed' })
          ),
          Deal.countDocuments(buildTenantQuery(req.companyId, { assignedTo: employee._id })),
          Commission.aggregate([
            {
              $match: buildTenantQuery(req.companyId, {
                employeeId: employee._id,
                status: 'Paid',
              }),
            },
            { $group: { _id: null, total: { $sum: '$netCommission' } } },
          ]),
        ]);

        return {
          employeeId: employee._id,
          name: employee.name,
          email: employee.email,
          totalLeads,
          completedLeads,
          totalDeals,
          paidRevenue: paidRevenue[0]?.total || 0,
          completionRate: totalLeads > 0 ? Number(((completedLeads / totalLeads) * 100).toFixed(2)) : 0,
        };
      })
    );

    return sendSuccess(res, 200, 'Employee performance metrics retrieved successfully', { metrics });
  } catch (error) {
    next(error);
  }
};

export const getAnalyticsReports = async (req, res, next) => {
  try {
    const { period = 'month' } = req.query;
    const dateFormat = getDateBucketFormat(period);
    const tenantMatch = buildTenantQuery(req.companyId);

    const [
      monthlyRevenue,
      agentPerformance,
      propertyTypes,
      conversionFunnel,
      leadSource,
      summary,
    ] = await Promise.all([
      Commission.aggregate([
        { $match: { ...tenantMatch, status: 'Paid' } },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
            revenue: { $sum: '$netCommission' },
          },
        },
        { $project: { _id: 0, month: '$_id', revenue: 1 } },
        { $sort: { month: 1 } },
      ]),
      Deal.aggregate([
        { $match: tenantMatch },
        {
          $lookup: {
            from: 'users',
            localField: 'assignedTo',
            foreignField: '_id',
            as: 'employee',
          },
        },
        { $unwind: '$employee' },
        {
          $group: {
            _id: '$assignedTo',
            name: { $first: '$employee.name' },
            deals: { $sum: 1 },
            revenue: {
              $sum: {
                $cond: [{ $eq: ['$dealStatus', 'Won'] }, '$dealValue', 0],
              },
            },
          },
        },
        { $project: { _id: 0, name: 1, deals: 1, revenue: 1 } },
        { $sort: { revenue: -1, deals: -1 } },
      ]),
      Property.aggregate([
        { $match: tenantMatch },
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $project: { _id: 0, type: '$_id', count: 1 } },
        { $sort: { count: -1 } },
      ]),
      Deal.aggregate([
        { $match: tenantMatch },
        { $group: { _id: '$dealStage', count: { $sum: 1 } } },
        { $project: { _id: 0, stage: '$_id', count: 1 } },
      ]),
      Booking.aggregate([
        { $match: tenantMatch },
        { $group: { _id: '$priority', leads: { $sum: 1 } } },
        { $project: { _id: 0, source: '$_id', leads: 1 } },
        { $sort: { leads: -1 } },
      ]),
      Promise.all([
        Deal.aggregate([
          { $match: { ...tenantMatch, dealStatus: 'Won' } },
          { $group: { _id: null, total: { $sum: '$dealValue' }, count: { $sum: 1 } } },
        ]),
        User.countDocuments(buildTenantQuery(req.companyId, { role: 'employee', isActive: true })),
      ]),
    ]);

    const wonDeals = summary[0][0]?.count || 0;
    const totalRevenue = summary[0][0]?.total || 0;
    const avgDealValue = wonDeals > 0 ? totalRevenue / wonDeals : 0;
    const totalBookings = await Booking.countDocuments(tenantMatch);
    const conversionRate = totalBookings > 0 ? Number(((wonDeals / totalBookings) * 100).toFixed(2)) : 0;

    return res.json({
      monthlyRevenue,
      agentPerformance,
      propertyTypes,
      conversionFunnel,
      leadSource,
      summary: {
        totalRevenue,
        avgDealValue,
        conversionRate,
        activeAgents: summary[1],
      },
    });
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════
// GLOBAL SEARCH (Cmd+K)
// ════════════════════════════════════════════════════════════
export const globalSearch = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.json({ leads: [], properties: [], deals: [], contacts: [] });
    }

    const regex = { $regex: q.trim(), $options: 'i' };
    const tenantQ = buildTenantQuery(req.companyId);

    const [leads, properties, deals, contacts] = await Promise.all([
      Lead.find({ ...tenantQ, $or: [{ leadName: regex }, { leadEmail: regex }, { leadPhone: regex }] })
        .select('leadName leadEmail priority leadStage')
        .limit(5),
      Property.find({ ...tenantQ, $or: [{ title: regex }, { location: regex }] })
        .select('title location price status')
        .limit(5),
      Deal.find({ ...tenantQ, $or: [{ dealName: regex }] })
        .select('dealName dealValue dealStage dealStatus')
        .limit(5),
      Contact.find({ ...tenantQ, $or: [{ firstName: regex }, { lastName: regex }, { email: regex }] })
        .select('firstName lastName email phone')
        .limit(5),
    ]);

    return res.json({ leads, properties, deals, contacts });
  } catch (error) {
    next(error);
  }
};

export default {
  getAdminAnalytics,
  getDashboardSummary,
  getEmployeeAnalytics,
  getFollowUpReminders,
  getEmployeePerformanceMetrics,
  getAnalyticsReports,
  globalSearch,
};
