/**
 * STANDARD RESPONSE FORMAT
 * All API endpoints should use this format
 * 
 * Success: { success: true, message: "...", data: {...} }
 * Error: { success: false, message: "...", errors: [] }
 */

export class ApiResponse {
  constructor(statusCode, message, data = null) {
    this.statusCode = statusCode;
    this.success = statusCode < 400;
    this.message = message;
    this.data = data;
    this.timestamp = new Date().toISOString();
  }

  toJSON() {
    return {
      success: this.success,
      message: this.message,
      ...(this.data && { data: this.data }),
      timestamp: this.timestamp,
    };
  }
}

export class ApiError extends Error {
  constructor(statusCode, message, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.timestamp = new Date().toISOString();
  }

  toJSON() {
    return {
      success: false,
      message: this.message,
      ...(this.errors && { errors: this.errors }),
      timestamp: this.timestamp,
    };
  }
}

/**
 * HELPER FUNCTIONS
 */

export const sendSuccess = (res, statusCode = 200, message = 'Success', data = null) => {
  const response = new ApiResponse(statusCode, message, data);
  res.status(statusCode).json(response.toJSON());
};

export const sendError = (res, statusCode = 500, message = 'Error', errors = null) => {
  const response = new ApiError(statusCode, message, errors);
  res.status(statusCode).json(response.toJSON());
};

export const sendPaginatedSuccess = (res, data, total, page, limit, message = 'Success') => {
  res.status(200).json({
    success: true,
    message,
    data,
    pagination: {
      total,
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 10,
      totalPages: Math.ceil(total / (parseInt(limit) || 10)),
    },
    timestamp: new Date().toISOString(),
  });
};

/**
 * Async error wrapper for controllers
 * Usage: app.post('/endpoint', asyncHandler(controllerFunction))
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    return Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default {
  ApiResponse,
  ApiError,
  sendSuccess,
  sendError,
  sendPaginatedSuccess,
  asyncHandler,
};
