import Commission from '../models/Commission.js';
import Contact from '../models/Contact.js';
import Deal from '../models/Deal.js';
import Property from '../models/Property.js';
import User from '../models/User.js';
import { assertUsageWithinPlan } from '../services/planService.js';
import { sendPaginatedSuccess, sendSuccess } from '../utils/response.js';
import { normalizeDealStage, DEAL_PIPELINE_STAGES } from '../constants/saas.js';
import {
  assertCompanyMemberAccess,
  assertTenantAccess,
  assertValidObjectId,
  buildTenantQuery,
  resolveActorId,
} from '../utils/tenant.js';

const serializeDeal = (deal) => ({
  ...deal,
  title: deal.dealName,
  value: deal.dealValue,
  stage: deal.dealStage,
});

const ensureCompanyAssignee = async (assignedTo, companyId) => {
  assertValidObjectId(assignedTo, 'assignedTo');
  const employee = await User.findById(assignedTo);
  assertCompanyMemberAccess(employee, companyId, ['employee'], 'Assigned employee access denied');
  return employee;
};

const ensureDealRelations = async ({ propertyId, contactId, assignedTo, companyId }) => {
  assertValidObjectId(propertyId, 'propertyId');
  assertValidObjectId(contactId, 'contactId');

  const [property, contact, employee] = await Promise.all([
    Property.findById(propertyId),
    Contact.findById(contactId),
    ensureCompanyAssignee(assignedTo, companyId),
  ]);

  assertTenantAccess(property, companyId, 'Property access denied');
  assertTenantAccess(contact, companyId, 'Contact access denied');

  return { property, contact, employee };
};

export const createDeal = async (req, res, next) => {
  try {
    const {
      dealName,
      title,
      dealValue,
      value,
      propertyId,
      contactId,
      assignedTo,
      expectedClosingDate,
      source,
      leadId,
      notes,
      priority,
      dealStage,
      stage,
    } = req.body;

    const normalizedDealName = dealName || title;
    const normalizedValue = dealValue ?? value;

    if (!normalizedDealName || !normalizedValue || !propertyId || !contactId || !assignedTo) {
      return res.status(400).json({
        message: 'Missing required fields: dealName/title, dealValue/value, propertyId, contactId, assignedTo',
      });
    }

    await assertUsageWithinPlan(req.companyId, 'deals');
    await ensureDealRelations({ propertyId, contactId, assignedTo, companyId: req.companyId });

    const normalizedStage = normalizeDealStage(dealStage || stage || 'New');
    const actorId = resolveActorId(req);

    const deal = new Deal({
      leadId: leadId || null,
      dealName: normalizedDealName,
      dealValue: Number(normalizedValue),
      propertyId,
      contactId,
      assignedTo,
      expectedClosingDate: expectedClosingDate || null,
      source: source || 'Other',
      companyId: req.companyId,
      dealStage: normalizedStage,
      dealStatus: normalizedStage === 'Closed' ? 'Won' : 'Active',
      priority: priority || 'Medium',
      notes,
      lastInteractionAt: new Date(),
      stageHistory: [
        {
          stage: normalizedStage,
          changedAt: new Date(),
          changedBy: actorId,
        },
      ],
    });

    deal.calculateLeadScore();
    await deal.save();

    const populatedDeal = await Deal.findById(deal._id)
      .populate('contactId')
      .populate('propertyId')
      .populate('assignedTo', 'name email role');

    return res.status(201).json({
      message: 'Deal created successfully',
      deal: serializeDeal(populatedDeal.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const getAllDeals = async (req, res, next) => {
  try {
    const { status, stage, priority, assignedTo, page = 1, limit = 20, search } = req.query;

    const query = buildTenantQuery(req.companyId);
    if (status) query.dealStatus = status;
    if (stage) query.dealStage = normalizeDealStage(stage);
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    if (search) {
      query.$or = [
        { dealName: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [deals, total] = await Promise.all([
      Deal.find(query)
        .populate('contactId', 'firstName lastName email phone contactType')
        .populate('propertyId', 'title location status')
        .populate('assignedTo', 'name email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Deal.countDocuments(query),
    ]);

    return sendPaginatedSuccess(
      res,
      deals.map((deal) => serializeDeal(deal.toObject())),
      total,
      pageNum,
      limitNum,
      'Deals retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

export const getDealById = async (req, res, next) => {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'deal id');

    const deal = await Deal.findById(id)
      .populate('contactId')
      .populate('propertyId')
      .populate('assignedTo', 'name email role')
      .populate('stageHistory.changedBy', 'name email');

    assertTenantAccess(deal, req.companyId, 'Access denied');

    return sendSuccess(res, 200, 'Deal retrieved successfully', {
      deal: serializeDeal(deal.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const updateDeal = async (req, res, next) => {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'deal id');

    const deal = await Deal.findById(id);
    assertTenantAccess(deal, req.companyId, 'Access denied');

    const allowedFields = [
      'dealName',
      'dealValue',
      'dealStatus',
      'priority',
      'notes',
      'tags',
      'expectedClosingDate',
      'commission',
      'commissionPercentage',
      'source',
      'lostReason',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        deal[field] = req.body[field];
      }
    }

    if (req.body.title !== undefined) {
      deal.dealName = req.body.title;
    }
    if (req.body.value !== undefined) {
      deal.dealValue = req.body.value;
    }
    if (req.body.assignedTo !== undefined) {
      await ensureCompanyAssignee(req.body.assignedTo, req.companyId);
      deal.assignedTo = req.body.assignedTo;
    }

    deal.lastInteractionAt = new Date();
    deal.calculateLeadScore();
    await deal.save();

    const updatedDeal = await Deal.findById(id)
      .populate('contactId')
      .populate('propertyId')
      .populate('assignedTo', 'name email role');

    return sendSuccess(res, 200, 'Deal updated successfully', {
      deal: serializeDeal(updatedDeal.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const updateDealStage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const normalizedStage = normalizeDealStage(req.body.newStage || req.body.stage);

    if (!DEAL_PIPELINE_STAGES.includes(normalizedStage)) {
      return res.status(400).json({
        message: `Invalid stage. Valid stages: ${DEAL_PIPELINE_STAGES.join(', ')}`,
      });
    }

    const deal = await Deal.findById(id);
    assertTenantAccess(deal, req.companyId, 'Access denied');

    await deal.updateStage(normalizedStage, resolveActorId(req));
    deal.calculateLeadScore();
    await deal.save();

    const updatedDeal = await Deal.findById(id)
      .populate('contactId')
      .populate('propertyId')
      .populate('assignedTo', 'name email role')
      .populate('stageHistory.changedBy', 'name email');

    return sendSuccess(res, 200, 'Deal stage updated successfully', {
      deal: serializeDeal(updatedDeal.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const closeDeal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, lostReason } = req.body;

    if (!status || !['Won', 'Lost'].includes(status)) {
      return res.status(400).json({ message: 'status must be either "Won" or "Lost"' });
    }

    const deal = await Deal.findById(id);
    assertTenantAccess(deal, req.companyId, 'Access denied');

    await deal.updateStage('Closed', resolveActorId(req));
    deal.dealStatus = status;
    deal.closedDate = new Date();
    if (status === 'Lost') {
      deal.lostReason = lostReason || 'Not specified';
    }
    await deal.save();

    if (status === 'Won') {
      const existingCommission = await Commission.findOne({
        dealId: deal._id,
        companyId: req.companyId,
      });

      if (!existingCommission) {
        const commission = new Commission({
          dealId: deal._id,
          employeeId: deal.assignedTo,
          propertyId: deal.propertyId,
          contactId: deal.contactId,
          dealValue: deal.dealValue,
          commissionPercentage: deal.commissionPercentage || 5,
          companyId: req.companyId,
          earnedDate: new Date(),
          commissionAmount: 0,
        });

        await commission.calculateCommission();
      }
    }

    const updatedDeal = await Deal.findById(id)
      .populate('contactId')
      .populate('propertyId')
      .populate('assignedTo', 'name email role');

    return sendSuccess(res, 200, `Deal ${status === 'Won' ? 'won' : 'lost'} successfully`, {
      deal: serializeDeal(updatedDeal.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const getDealsByStage = async (req, res, next) => {
  try {
    const stats = await Deal.aggregate([
      { $match: { companyId: new mongoose.Types.ObjectId(req.companyId) } },
      {
        $group: {
          _id: '$dealStage',
          count: { $sum: 1 },
          totalValue: { $sum: '$dealValue' },
          deals: { $push: '$$ROOT' },
        },
      },
    ]);

    // Map results back to the pipeline structure
    const pipeline = await Promise.all(
      DEAL_PIPELINE_STAGES.map(async (stage) => {
        const stageData = stats.find((s) => s._id === stage) || {
          count: 0,
          totalValue: 0,
          deals: [],
        };

        // Populate the deals for the stage (since push $$ROOT doesn't populate)
        const populatedDeals = await Deal.populate(stageData.deals, [
          { path: 'contactId', select: 'firstName lastName email' },
          { path: 'propertyId', select: 'title' },
          { path: 'assignedTo', select: 'name email' },
        ]);

        return {
          stage,
          count: stageData.count,
          totalValue: stageData.totalValue,
          deals: populatedDeals.map((deal) => serializeDeal(deal)),
        };
      })
    );

    return sendSuccess(res, 200, 'Pipeline retrieved successfully', { pipeline });
  } catch (error) {
    next(error);
  }
};

export const getTopLeads = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const deals = await Deal.find(buildTenantQuery(req.companyId, { dealStatus: 'Active' }))
      .populate('contactId', 'firstName lastName email')
      .populate('propertyId', 'title')
      .populate('assignedTo', 'name email')
      .sort({ leadScore: -1, priority: 1 })
      .limit(Math.min(parseInt(limit, 10) || 10, 50));

    return sendSuccess(res, 200, 'Top leads retrieved successfully', {
      deals: deals.map((deal) => serializeDeal(deal.toObject())),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteDeal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deal = await Deal.findById(id);
    assertTenantAccess(deal, req.companyId, 'Access denied');

    await Deal.findByIdAndDelete(id);
    return sendSuccess(res, 200, 'Deal deleted successfully');
  } catch (error) {
    next(error);
  }
};

export default {
  createDeal,
  getAllDeals,
  getDealById,
  updateDeal,
  updateDealStage,
  closeDeal,
  getDealsByStage,
  getTopLeads,
  deleteDeal,
};
