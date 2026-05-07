import Company from '../models/Company.js';
import Admin from '../models/Admin.js';
import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';

/**
 * GET ALL COMPANIES (with filters)
 */
export const getCompanies = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.approvalStatus = status;

    const companies = await Company.find(query).sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Companies retrieved successfully', companies);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

/**
 * APPROVE COMPANY
 */
export const approveCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const company = await Company.findById(id);
    
    if (!company) return sendError(res, 404, 'Company not found');
    
    company.approvalStatus = 'approved';
    company.isActive = true;
    await company.save();

    return sendSuccess(res, 200, 'Company approved successfully', company);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

/**
 * REJECT COMPANY
 */
export const rejectCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const company = await Company.findById(id);
    
    if (!company) return sendError(res, 404, 'Company not found');
    
    company.approvalStatus = 'rejected';
    company.isActive = false;
    await company.save();

    return sendSuccess(res, 200, 'Company rejected', company);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

/**
 * TOGGLE COMPANY ACTIVE STATUS
 */
export const toggleCompanyActive = async (req, res) => {
  try {
    const { id } = req.params;
    const company = await Company.findById(id);
    
    if (!company) return sendError(res, 404, 'Company not found');
    
    company.isActive = !company.isActive;
    await company.save();

    return sendSuccess(res, 200, `Company ${company.isActive ? 'activated' : 'deactivated'}`, company);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

/**
 * GET ALL IDENTITIES (Audit)
 * Superadmin can see all system accounts
 */
export const getIdentities = async (req, res) => {
  try {
    const admins = await Admin.find().select('name email role password companyId createdAt');
    const users = await User.find().select('name email role password createdAt');
    
    const allIdentities = [
      ...admins.map(a => ({ ...a._doc, type: 'Staff/Admin' })),
      ...users.map(u => ({ ...u._doc, type: 'Client/User' }))
    ].sort((a, b) => b.createdAt - a.createdAt);

    return sendSuccess(res, 200, 'System identities retrieved', allIdentities);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

/**
 * DELETE IDENTITY
 * Superadmin can remove any account
 */
export const deleteIdentity = async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.query; // 'Staff/Admin' or 'Client/User'

    if (type === 'Staff/Admin') {
      const admin = await Admin.findById(id);
      if (admin && admin.role === 'superadmin') {
        return sendError(res, 403, 'Root superadmins cannot be purged from the vault.');
      }
      await Admin.findByIdAndDelete(id);
    } else {
      await User.findByIdAndDelete(id);
    }

    return sendSuccess(res, 200, 'Identity successfully purged from registry');
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};
