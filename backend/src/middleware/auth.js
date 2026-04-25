import jwt from 'jsonwebtoken';
import Company from '../models/Company.js';
import { ApiError } from '../utils/response.js';
import { idsEqual } from '../utils/tenant.js';

export const authenticate = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      ...decoded,
      userId: decoded.userId || decoded.id,
      id: decoded.userId || decoded.id,
    };
    req.companyId = decoded.companyId || null;
    if (decoded.type === 'admin') {
      req.admin = req.user;
    }
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

export const authenticateOptional = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      ...decoded,
      userId: decoded.userId || decoded.id,
      id: decoded.userId || decoded.id,
    };
    req.companyId = decoded.companyId || null;
    if (decoded.type === 'admin') {
      req.admin = req.user;
    }

    next();
  } catch (error) {
    // Public routes can continue without auth context if token is stale/invalid.
    req.user = undefined;
    req.companyId = null;
    req.admin = undefined;
    next();
  }
};

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.type !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  req.admin = req.user;
  next();
};

export const requireSuperAdmin = (req, res, next) => {
  if (!req.user || req.user.type !== 'admin' || req.user.role !== 'superadmin') {
    return res.status(403).json({ message: 'Super Admin access required' });
  }
  next();
};

export const requireUser = (req, res, next) => {
  if (!req.user || req.user.type !== 'user') {
    return res.status(403).json({ message: 'User access required' });
  }
  next();
};

// Require employee role
export const requireEmployee = (req, res, next) => {
  if (!req.user || req.user.type !== 'user' || req.user.role !== 'employee') {
    return res.status(403).json({ message: 'Employee access required' });
  }
  next();
};

export const requireSeller = (req, res, next) => {
  if (!req.user || req.user.type !== 'user' || req.user.role !== 'seller') {
    return res.status(403).json({ message: 'Seller access required' });
  }
  next();
};

// Generic authorize middleware for multiple roles
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // For admin users, grant access
    if (req.user.type === 'admin') {
      return next();
    }

    // For regular users, check their role
    if (req.user.type === 'user' && allowedRoles.includes(req.user.role)) {
      return next();
    }

    return res.status(403).json({ message: 'Insufficient permissions' });
  };
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (req.user.type === 'admin') {
      if (allowedRoles.includes('admin') || allowedRoles.includes(req.user.role)) {
        return next();
      }
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    if (req.user.type === 'user' && allowedRoles.includes(req.user.role)) {
      return next();
    }

    return res.status(403).json({ message: 'Insufficient permissions' });
  };
};

/**
 * MULTI-TENANT MIDDLEWARE
 * Ensures that authenticated user must have a companyId
 * Use this middleware to protect tenant-specific routes
 */
export const requireCompanyAccess = (req, res, next) => {
  if (!req.user || !req.companyId) {
    return res.status(403).json({ message: 'Company context required' });
  }
  next();
};

export const requireActiveCompany = async (req, res, next) => {
  try {
    if (!req.companyId) {
      return res.status(403).json({ message: 'Company context required' });
    }

    const company = await Company.findById(req.companyId).select('_id name plan isActive');
    if (!company || !company.isActive) {
      return res.status(403).json({ message: 'Company is inactive' });
    }

    req.company = company;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * CHECK COMPANY ACCESS FOR A RESOURCE
 * Ensures the resource's companyId matches the requester's companyId
 * @param {Object} resource - The database document to check
 * @returns {Boolean} - true if access is allowed
 */
export const checkCompanyAccess = (resource, userCompanyId) => {
  if (!resource || !userCompanyId) {
    return false;
  }

  return idsEqual(resource.companyId, userCompanyId);
};

/**
 * MIDDLEWARE: Verify company access for a specific resource
 * Pass the model and the id parameter name
 */
export const verifyCompanyAccess = (Model, idParamName = 'id') => {
  return async (req, res, next) => {
    try {
      if (!req.companyId) {
        return res.status(403).json({ message: 'Company context required' });
      }

      const resourceId = req.params[idParamName];
      const resource = await Model.findById(resourceId);

      if (!resource) {
        return res.status(404).json({ message: 'Resource not found' });
      }

      // Check if resource belongs to user's company
      if (!checkCompanyAccess(resource, req.companyId)) {
        return res.status(403).json({ message: 'Access denied: Resource does not belong to your company' });
      }

      req.resource = resource; // Attach resource to request for later use
      next();
    } catch (error) {
      next(error);
    }
  };
};

export const verifyTenantAccess = (resourceResolver) => {
  return async (req, res, next) => {
    try {
      if (!req.companyId) {
        throw new ApiError(403, 'Company context required');
      }

      const resource = await resourceResolver(req);
      if (!resource) {
        throw new ApiError(404, 'Resource not found');
      }

      if (!checkCompanyAccess(resource, req.companyId)) {
        throw new ApiError(403, 'Access denied');
      }

      req.resource = resource;
      next();
    } catch (error) {
      next(error);
    }
  };
};

export const errorHandler = (err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : {},
  });
};
