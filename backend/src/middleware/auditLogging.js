import AuditLog from '../models/AuditLog.js';

/**
 * Audit Logging Middleware
 * Automatically logs all HTTP requests and responses
 */

export const auditLoggingMiddleware = async (req, res, next) => {
  const startTime = Date.now();

  // Capture response details
  const originalSend = res.send;
  let responseData = null;
  let responseSize = 0;

  res.send = function (data) {
    responseData = data;
    responseSize = data ? data.length : 0;
    return originalSend.call(this, data);
  };

  // Wait for response to finish
  res.on('finish', async () => {
    try {
      const duration = Date.now() - startTime;
      
      // Determine action from HTTP method and endpoint
      const action = getActionFromRequest(req);
      
      // Determine entity from endpoint
      const { entity, entityId, entityName } = getEntityFromRequest(req);

      // Don't log health checks
      if (req.path === '/health' || req.path === '/api/health') {
        return;
      }

      // Determine severity
      const severity = getSeverity(res.statusCode, action);

      // Determine status
      let status = 'success';
      if (res.statusCode >= 400 && res.statusCode < 500) {
        status = 'warning';
      } else if (res.statusCode >= 500) {
        status = 'failure';
      }

      // Extract changes if available
      const changes = extractChanges(req, res, responseData);

      // Create audit log
      const auditData = {
        userId: req.user?.id || null,
        userEmail: req.user?.email || null,
        companyId: req.user?.companyId || null,
        action,
        entity,
        entityId,
        entityName,
        changes,
        description: generateDescription(action, entity, entityName),
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent'],
        status,
        statusCode: res.statusCode,
        errorMessage: status === 'failure' ? `HTTP ${res.statusCode}` : null,
        metadata: {
          method: req.method,
          endpoint: req.originalUrl,
          duration,
          requestSize: req.headers['content-length'] || 0,
          responseSize,
        },
        severity,
        tags: getTagsFromRequest(req),
      };

      // Create log asynchronously (don't wait for it)
      AuditLog.createLog(auditData).catch((err) => {
        console.error('Error logging audit:', err);
      });
    } catch (error) {
      console.error('Audit middleware error:', error);
    }
  });

  next();
};

/**
 * Determine action from HTTP method and endpoint
 */
function getActionFromRequest(req) {
  const method = req.method;
  const path = req.path;

  if (path.includes('login')) return 'LOGIN';
  if (path.includes('logout')) return 'LOGOUT';
  if (path.includes('signup')) return 'SIGNUP';
  if (path.includes('verify')) return 'EMAIL_VERIFIED';
  if (path.includes('password')) return 'PASSWORD_CHANGED';
  if (path.includes('export')) return 'EXPORT';
  if (path.includes('import')) return 'IMPORT';
  if (path.includes('download')) return 'DOWNLOAD';
  if (path.includes('upload')) return 'UPLOAD';

  if (method === 'POST') return 'CREATE';
  if (method === 'GET') return 'READ';
  if (method === 'PUT' || method === 'PATCH') return 'UPDATE';
  if (method === 'DELETE') return 'DELETE';

  return 'READ';
}

/**
 * Determine entity and ID from request
 */
function getEntityFromRequest(req) {
  const path = req.path;
  const pathParts = path.split('/').filter(Boolean);

  let entity = 'System';
  let entityId = null;
  let entityName = null;

  // Extract entity from API endpoint pattern: /api/{entity}/{id:optional}/{action:optional}
  if (pathParts.length >= 2) {
    const entityPath = pathParts[1];

    // Map path to entity model
    const entityMap = {
      properties: 'Property',
      bookings: 'Booking',
      deals: 'Deal',
      contacts: 'Contact',
      commissions: 'Commission',
      tasks: 'Task',
      'site-visits': 'SiteVisit',
      users: 'User',
      employees: 'User',
      automation: 'AutomationRule',
      analytics: 'System',
      data: 'System',
    };

    entity = entityMap[entityPath] || 'System';

    // Try to extract ID from path
    if (pathParts.length >= 3 && pathParts[2] !== 'filter' && pathParts[2] !== 'search') {
      entityId = pathParts[2];
    }
  }

  return { entity, entityId, entityName };
}

/**
 * Determine severity level
 */
function getSeverity(statusCode, action) {
  // Critical actions
  if (['DELETE', 'PASSWORD_CHANGED', 'ACCOUNT_LOCKED'].includes(action)) {
    return 'high';
  }

  // Failed requests
  if (statusCode >= 500) return 'critical';
  if (statusCode >= 400) return 'medium';

  return 'low';
}

/**
 * Extract changes from request body (for CRUD operations)
 */
function extractChanges(req, res, responseData) {
  const changes = {};

  // For CREATE operations, capture the new data
  if (req.method === 'POST' && req.body) {
    changes.after = sanitizeData(req.body);
  }

  // For UPDATE/PATCH, capture both old and new
  if ((req.method === 'PUT' || req.method === 'PATCH') && req.body) {
    changes.after = sanitizeData(req.body);
    // Could extract "before" from current data if available
  }

  // For DELETE, capture deleted ID
  if (req.method === 'DELETE') {
    changes.deletedId = req.params.id;
  }

  return Object.keys(changes).length > 0 ? changes : null;
}

/**
 * Generate human-readable description
 */
function generateDescription(action, entity, entityName) {
  const descriptions = {
    LOGIN: `User logged in`,
    LOGOUT: `User logged out`,
    SIGNUP: `New account created`,
    CREATE: `New ${entity} created${entityName ? ` - ${entityName}` : ''}`,
    READ: `${entity} viewed`,
    UPDATE: `${entity} updated${entityName ? ` - ${entityName}` : ''}`,
    DELETE: `${entity} deleted${entityName ? ` - ${entityName}` : ''}`,
    EXPORT: `Data exported`,
    IMPORT: `Data imported`,
    EMAIL_VERIFIED: `Email verified`,
    PASSWORD_CHANGED: `Password changed`,
    PASSWORD_RESET: `Password reset`,
  };

  return descriptions[action] || `${action} - ${entity}`;
}

/**
 * Get client IP address
 */
function getClientIp(req) {
  return (
    req.headers['x-forwarded-for']?.split(',')[0] ||
    req.connection.remoteAddress ||
    req.socket.remoteAddress ||
    'unknown'
  );
}

/**
 * Get tags for filtering
 */
function getTagsFromRequest(req) {
  const tags = [];

  if (req.path.includes('admin')) tags.push('admin');
  if (req.path.includes('auth')) tags.push('authentication');
  if (req.path.includes('password')) tags.push('password');
  if (req.path.includes('user')) tags.push('user-management');
  if (req.path.includes('data')) tags.push('data-management');

  return tags;
}

/**
 * Sanitize sensitive data from logs
 */
function sanitizeData(obj) {
  if (typeof obj !== 'object') return obj;

  const sanitized = { ...obj };
  const sensitiveFields = ['password', 'token', 'secret', 'apiKey', 'creditCard', 'ssn'];

  sensitiveFields.forEach((field) => {
    if (sanitized[field]) {
      sanitized[field] = '***REDACTED***';
    }
  });

  return sanitized;
}

/**
 * Manual audit log creation (for specific business logic)
 */
export const logAuditEvent = async (userId, action, entity, entityId, description, companyId = null) => {
  try {
    const auditData = {
      userId,
      action,
      entity,
      entityId,
      description,
      companyId,
      status: 'success',
      severity: 'low',
    };

    await AuditLog.createLog(auditData);
  } catch (error) {
    console.error('Error logging audit event:', error);
  }
};

export default auditLoggingMiddleware;
