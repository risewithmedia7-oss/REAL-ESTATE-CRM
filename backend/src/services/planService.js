import Booking from '../models/Booking.js';
import Company from '../models/Company.js';
import Contact from '../models/Contact.js';
import Deal from '../models/Deal.js';
import Property from '../models/Property.js';
import User from '../models/User.js';
import { DEFAULT_COMPANY_USAGE, PLAN_LIMITS, buildPlanLimit } from '../constants/saas.js';
import { ApiError } from '../utils/response.js';

const buildCompanyLimits = (company) => {
  const plan = company?.plan || 'free';
  return buildPlanLimit(plan, company?.planLimit || {});
};

const countByMetric = async (companyId, metric) => {
  switch (metric) {
    case 'properties':
      return Property.countDocuments({ companyId });
    case 'employees':
      return User.countDocuments({ companyId, role: 'employee' });
    case 'sellers':
      return User.countDocuments({ companyId, role: 'seller' });
    case 'activeBookings':
      return Booking.countDocuments({
        companyId,
        status: { $in: ['Pending', 'Confirmed'] },
      });
    case 'contacts':
      return Contact.countDocuments({ companyId });
    case 'deals':
      return Deal.countDocuments({ companyId });
    default:
      throw new ApiError(400, `Unsupported usage metric: ${metric}`);
  }
};

export const getCompanyUsage = async (companyId) => {
  const [properties, employees, sellers, activeBookings, contacts, deals] = await Promise.all([
    countByMetric(companyId, 'properties'),
    countByMetric(companyId, 'employees'),
    countByMetric(companyId, 'sellers'),
    countByMetric(companyId, 'activeBookings'),
    countByMetric(companyId, 'contacts'),
    countByMetric(companyId, 'deals'),
  ]);

  return {
    ...DEFAULT_COMPANY_USAGE,
    properties,
    employees,
    sellers,
    activeBookings,
    contacts,
    deals,
  };
};

export const getCompanyPlanSnapshot = async (companyId) => {
  const company = await Company.findById(companyId).lean();
  if (!company) {
    throw new ApiError(404, 'Company not found');
  }

  if (!company.isActive) {
    throw new ApiError(403, 'Company is inactive');
  }

  const usage = await getCompanyUsage(companyId);

  return {
    company,
    usage,
    limits: buildCompanyLimits(company),
  };
};

export const assertUsageWithinPlan = async (companyId, metric, increment = 1) => {
  const { company, usage, limits } = await getCompanyPlanSnapshot(companyId);
  const limit = limits[metric];

  if (limit === undefined) {
    throw new ApiError(400, `Unsupported plan metric: ${metric}`);
  }

  if (Number.isFinite(limit) && (usage[metric] || 0) + increment > limit) {
    throw new ApiError(
      403,
      `${company.plan} plan limit reached for ${metric}. Upgrade to continue.`
    );
  }

  return {
    company,
    usage,
    limits,
  };
};

export const getPlanCatalog = () => PLAN_LIMITS;

export default {
  getCompanyUsage,
  getCompanyPlanSnapshot,
  assertUsageWithinPlan,
  getPlanCatalog,
};
