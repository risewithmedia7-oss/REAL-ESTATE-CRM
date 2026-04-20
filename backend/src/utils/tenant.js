import mongoose from 'mongoose';
import { ApiError } from './response.js';

export const toObjectIdString = (value) => {
  if (!value) {
    return null;
  }

  if (typeof value === 'string') {
    return value;
  }

  if (value instanceof mongoose.Types.ObjectId) {
    return value.toString();
  }

  if (typeof value === 'object' && typeof value.toString === 'function') {
    return value.toString();
  }

  return String(value);
};

export const idsEqual = (left, right) => {
  const leftId = toObjectIdString(left);
  const rightId = toObjectIdString(right);
  return Boolean(leftId && rightId && leftId === rightId);
};

export const buildTenantQuery = (companyId, query = {}) => {
  if (!companyId) {
    throw new ApiError(403, 'Company context required');
  }

  return {
    ...query,
    companyId,
  };
};

export const assertTenantAccess = (resource, companyId, message = 'Access denied') => {
  if (!resource) {
    throw new ApiError(404, 'Resource not found');
  }

  if (!companyId || !idsEqual(resource.companyId, companyId)) {
    throw new ApiError(403, message);
  }

  return resource;
};

export const assertCompanyMemberAccess = (
  member,
  companyId,
  allowedRoles = [],
  message = 'Access denied'
) => {
  assertTenantAccess(member, companyId, message);

  if (allowedRoles.length > 0 && !allowedRoles.includes(member.role)) {
    throw new ApiError(403, message);
  }

  return member;
};

export const assertValidObjectId = (value, fieldName = 'id') => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    throw new ApiError(400, `Invalid ${fieldName}`);
  }
};

export const resolveActorId = (req) => req.user?.userId || req.user?.id || null;

export default {
  toObjectIdString,
  idsEqual,
  buildTenantQuery,
  assertTenantAccess,
  assertCompanyMemberAccess,
  assertValidObjectId,
  resolveActorId,
};
