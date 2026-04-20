import Commission from '../models/Commission.js';
import Deal from '../models/Deal.js';
import User from '../models/User.js';
import { sendPaginatedSuccess, sendSuccess } from '../utils/response.js';
import {
  assertCompanyMemberAccess,
  assertTenantAccess,
  assertValidObjectId,
  buildTenantQuery,
} from '../utils/tenant.js';

const serializeCommission = (commission) => ({
  ...commission,
  agent: commission.employeeId?.name,
  dealTitle: commission.dealId?.dealName,
  amount: commission.netCommission,
  rate: commission.commissionPercentage,
  date: commission.earnedDate || commission.createdAt,
});

export const createCommission = async (req, res, next) => {
  try {
    const { dealId, employeeId, dealValue, commissionPercentage, bonusCommission, deductions } =
      req.body;

    if (!dealId || !employeeId || !dealValue) {
      return res
        .status(400)
        .json({ message: 'Missing required fields: dealId, employeeId, dealValue' });
    }

    assertValidObjectId(dealId, 'dealId');
    assertValidObjectId(employeeId, 'employeeId');

    const [deal, employee] = await Promise.all([Deal.findById(dealId), User.findById(employeeId)]);
    assertTenantAccess(deal, req.companyId, 'Deal access denied');
    assertCompanyMemberAccess(employee, req.companyId, ['employee'], 'Employee access denied');

    const existingCommission = await Commission.findOne({ dealId, companyId: req.companyId });
    if (existingCommission) {
      return res.status(400).json({ message: 'Commission already exists for this deal' });
    }

    const commission = new Commission({
      dealId,
      employeeId,
      propertyId: deal.propertyId,
      contactId: deal.contactId,
      dealValue,
      commissionPercentage: commissionPercentage || 5,
      companyId: req.companyId,
      earnedDate: new Date(),
      bonusCommission: bonusCommission || 0,
      deductions: deductions || 0,
      commissionAmount: 0,
    });

    await commission.calculateCommission();

    const populated = await Commission.findById(commission._id)
      .populate('employeeId', 'name email')
      .populate('dealId', 'dealName dealValue');

    return res.status(201).json({
      message: 'Commission created successfully',
      commission: serializeCommission(populated.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const getAllCommissions = async (req, res, next) => {
  try {
    const { status, employeeId, fromDate, toDate, page = 1, limit = 20 } = req.query;

    const query = buildTenantQuery(req.companyId);
    if (status) query.status = status;
    if (employeeId) query.employeeId = employeeId;
    if (fromDate || toDate) {
      query.earnedDate = {};
      if (fromDate) query.earnedDate.$gte = new Date(fromDate);
      if (toDate) query.earnedDate.$lte = new Date(toDate);
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [commissions, total] = await Promise.all([
      Commission.find(query)
        .populate('employeeId', 'name email')
        .populate('dealId', 'dealName dealValue')
        .sort({ earnedDate: -1, createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Commission.countDocuments(query),
    ]);

    return sendPaginatedSuccess(
      res,
      commissions.map((commission) => serializeCommission(commission.toObject())),
      total,
      pageNum,
      limitNum,
      'Commissions retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

export const getCommissionById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const commission = await Commission.findById(id)
      .populate('employeeId', 'name email')
      .populate('dealId')
      .populate('approvedBy', 'name')
      .populate('splitWith.employeeId', 'name email');

    assertTenantAccess(commission, req.companyId, 'Access denied');

    return sendSuccess(res, 200, 'Commission retrieved successfully', {
      commission: serializeCommission(commission.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const updateCommission = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { bonusCommission, deductions, commissionPercentage, notes } = req.body;

    const commission = await Commission.findById(id);
    assertTenantAccess(commission, req.companyId, 'Access denied');

    if (commission.status !== 'Pending') {
      return res.status(400).json({ message: 'Can only update pending commissions' });
    }

    if (bonusCommission !== undefined) commission.bonusCommission = bonusCommission;
    if (deductions !== undefined) commission.deductions = deductions;
    if (commissionPercentage !== undefined) commission.commissionPercentage = commissionPercentage;
    if (notes !== undefined) commission.notes = notes;

    await commission.calculateCommission();

    const updated = await Commission.findById(id)
      .populate('employeeId', 'name email')
      .populate('dealId', 'dealName dealValue');

    return sendSuccess(res, 200, 'Commission updated successfully', {
      commission: serializeCommission(updated.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const approveCommission = async (req, res, next) => {
  try {
    const { id } = req.params;

    const commission = await Commission.findById(id);
    assertTenantAccess(commission, req.companyId, 'Access denied');

    if (commission.status !== 'Pending') {
      return res.status(400).json({ message: 'Commission is not pending' });
    }

    await commission.approve(req.user.id);

    const approved = await Commission.findById(id)
      .populate('employeeId', 'name email')
      .populate('approvedBy', 'name')
      .populate('dealId', 'dealName dealValue');

    return sendSuccess(res, 200, 'Commission approved successfully', {
      commission: serializeCommission(approved.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const markAsPaid = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { method, reference, bankDetails } = req.body;

    const commission = await Commission.findById(id);
    assertTenantAccess(commission, req.companyId, 'Access denied');

    if (commission.status !== 'Approved') {
      return res.status(400).json({ message: 'Commission must be approved before payment' });
    }

    await commission.markAsPaid({ method, reference, bankDetails });

    const paid = await Commission.findById(id)
      .populate('employeeId', 'name email')
      .populate('dealId', 'dealName dealValue');

    return sendSuccess(res, 200, 'Commission marked as paid successfully', {
      commission: serializeCommission(paid.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const disputeCommission = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({ message: 'Dispute reason is required' });
    }

    const commission = await Commission.findById(id);
    assertTenantAccess(commission, req.companyId, 'Access denied');

    await commission.dispute(reason, req.user.id);

    const disputed = await Commission.findById(id)
      .populate('employeeId', 'name email')
      .populate('disputedBy', 'name')
      .populate('dealId', 'dealName dealValue');

    return sendSuccess(res, 200, 'Commission disputed successfully', {
      commission: serializeCommission(disputed.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const getEmployeeEarnings = async (req, res, next) => {
  try {
    const employeeId = req.query.employeeId || req.params.employeeId;
    const { fromDate, toDate } = req.query;

    if (!employeeId) {
      return res.status(400).json({ message: 'employeeId is required' });
    }

    const query = buildTenantQuery(req.companyId, { employeeId });
    if (fromDate || toDate) {
      query.earnedDate = {};
      if (fromDate) query.earnedDate.$gte = new Date(fromDate);
      if (toDate) query.earnedDate.$lte = new Date(toDate);
    }

    const commissions = await Commission.find(query)
      .populate('dealId', 'dealName dealValue')
      .populate('employeeId', 'name email');

    const stats = {
      totalEarned: 0,
      totalApproved: 0,
      totalPaid: 0,
      totalPending: 0,
      byStatus: {},
    };

    commissions.forEach((commission) => {
      const amount = commission.netCommission || 0;
      stats.totalEarned += amount;

      if (commission.status === 'Paid') stats.totalPaid += amount;
      else if (commission.status === 'Approved') stats.totalApproved += amount;
      else if (commission.status === 'Pending') stats.totalPending += amount;

      if (!stats.byStatus[commission.status]) {
        stats.byStatus[commission.status] = { count: 0, total: 0 };
      }

      stats.byStatus[commission.status].count += 1;
      stats.byStatus[commission.status].total += amount;
    });

    return sendSuccess(res, 200, 'Employee earnings retrieved successfully', {
      employeeId,
      stats,
      commissions: commissions.map((commission) => serializeCommission(commission.toObject())),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCommission = async (req, res, next) => {
  try {
    const { id } = req.params;
    const commission = await Commission.findById(id);
    assertTenantAccess(commission, req.companyId, 'Access denied');

    if (commission.status !== 'Pending') {
      return res.status(400).json({ message: 'Can only delete pending commissions' });
    }

    await Commission.findByIdAndDelete(id);
    return sendSuccess(res, 200, 'Commission deleted successfully');
  } catch (error) {
    next(error);
  }
};

export default {
  createCommission,
  getAllCommissions,
  getCommissionById,
  updateCommission,
  approveCommission,
  markAsPaid,
  disputeCommission,
  getEmployeeEarnings,
  deleteCommission,
};
