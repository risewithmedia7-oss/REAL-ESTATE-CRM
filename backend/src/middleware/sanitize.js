/**
 * INPUT SANITIZATION MIDDLEWARE
 * Prevents XSS, injection attacks, and cleans input data
 */

import DOMPurify from 'isomorphic-dompurify';

// Sanitize strings to prevent XSS
const sanitizeString = (str) => {
  if (typeof str !== 'string') return str;
  // Remove HTML tags and dangerous characters
  return DOMPurify.sanitize(str, { ALLOWED_TAGS: [] });
};

// Recursively sanitize object
const sanitizeObject = (obj) => {
  if (obj === null || typeof obj !== 'object') {
    return sanitizeString(obj);
  }

  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item));
  }

  const sanitized = {};
  for (const key in obj) {
    // Skip sensitive fields that shouldn't be modified
    if (['password', 'token', '_id', 'id'].includes(key)) {
      sanitized[key] = obj[key];
    } else {
      sanitized[key] = sanitizeObject(obj[key]);
    }
  }
  return sanitized;
};

// Middleware to sanitize all request data
export const sanitizeInput = (req, res, next) => {
  // Sanitize body
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }

  // Sanitize query parameters
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObject(req.query);
  }

  // Sanitize URL params (already handled by Express but good to be explicit)
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeObject(req.params);
  }

  next();
};

export default sanitizeInput;
