/**
 * CENTRAL ERROR HANDLER MIDDLEWARE
 * Catches all errors and returns standardized error response
 */

import { ApiError } from '../utils/response.js';

export const globalErrorHandler = (err, req, res, next) => {
  // Default error values
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || null;

  // MongoDB errors
  if (err.name === 'MongoError' || err.name === 'MongoServerError') {
    statusCode = 400;
    message = 'Database error';
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      message = `${field} already exists`;
    }
  }

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.keys(err.errors).map(key => ({
      field: key,
      message: err.errors[key].message,
    }));
  }

  // Mongoose cast errors (invalid ID format)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path} format`;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  // Zod validation errors
  if (err.name === 'ZodError') {
    statusCode = 400;
    message = 'Validation failed';
    const issues = err.issues || err.errors || [];
    errors = issues.map(e => ({
      field: e.path.join('.'),
      message: e.message,
    }));
  }

  // Log error in development
  if (process.env.NODE_ENV !== 'production') {
    console.error('🔴 Error:', {
      statusCode,
      message,
      stack: err.stack,
      errors,
    });
  }

  // Send response
  const apiError = new ApiError(statusCode, message, errors);
  res.status(statusCode).json(apiError.toJSON());
};

export default globalErrorHandler;
