import Company from '../models/Company.js';
import Admin from '../models/Admin.js';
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
