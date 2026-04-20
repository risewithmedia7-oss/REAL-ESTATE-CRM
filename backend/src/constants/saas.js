export const COMPANY_PLANS = ['free', 'pro', 'enterprise'];

export const COMPANY_MEMBER_ROLES = ['employee', 'seller', 'client'];
export const ADMIN_ROLES = ['admin', 'superadmin'];

export const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
export const BOOKING_PRIORITIES = ['Hot', 'Warm', 'Cold'];

export const DEAL_PIPELINE_STAGES = ['New', 'Contacted', 'Visit', 'Negotiation', 'Closed'];
export const DEAL_STAGE_ALIASES = {
  new: 'New',
  contacted: 'Contacted',
  visit: 'Visit',
  visited: 'Visit',
  'site visit scheduled': 'Visit',
  negotiation: 'Negotiation',
  closed: 'Closed',
};

export const DEAL_STATUSES = ['Active', 'Won', 'Lost', 'On Hold'];
export const VISIT_STATUSES = ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled', 'No-Show'];
export const COMMISSION_STATUSES = ['Pending', 'Approved', 'Paid', 'On Hold', 'Disputed'];

export const PLAN_LIMITS = {
  free: {
    properties: 10,
    employees: 2,
    sellers: 3,
    activeBookings: 50,
    contacts: 500,
    deals: 100,
  },
  pro: {
    properties: 100,
    employees: 20,
    sellers: 25,
    activeBookings: 500,
    contacts: 5000,
    deals: 2000,
  },
  enterprise: {
    properties: Number.POSITIVE_INFINITY,
    employees: Number.POSITIVE_INFINITY,
    sellers: Number.POSITIVE_INFINITY,
    activeBookings: Number.POSITIVE_INFINITY,
    contacts: Number.POSITIVE_INFINITY,
    deals: Number.POSITIVE_INFINITY,
  },
};

export const DEFAULT_COMPANY_USAGE = {
  properties: 0,
  employees: 0,
  sellers: 0,
  activeBookings: 0,
  contacts: 0,
  deals: 0,
};

export const buildPlanLimit = (plan = 'free', overrides = {}) => {
  const baseLimits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;
  return {
    ...baseLimits,
    ...overrides,
  };
};

export const normalizeDealStage = (stage) => {
  if (!stage) {
    return DEAL_PIPELINE_STAGES[0];
  }

  const normalized = DEAL_STAGE_ALIASES[String(stage).trim().toLowerCase()];
  return normalized || stage;
};

export default {
  COMPANY_PLANS,
  COMPANY_MEMBER_ROLES,
  ADMIN_ROLES,
  BOOKING_STATUSES,
  BOOKING_PRIORITIES,
  DEAL_PIPELINE_STAGES,
  DEAL_STAGE_ALIASES,
  DEAL_STATUSES,
  VISIT_STATUSES,
  COMMISSION_STATUSES,
  PLAN_LIMITS,
  DEFAULT_COMPANY_USAGE,
  buildPlanLimit,
  normalizeDealStage,
};
