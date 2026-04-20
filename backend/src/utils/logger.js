/**
 * LOGGING MIDDLEWARE
 * Uses morgan for HTTP request logging + console for app events
 */

import morgan from 'morgan';

// Custom morgan format for better visibility
const morganFormat = ':method :url :status :response-time ms - :res[content-length]';

// Create logger with custom format
export const requestLogger = morgan(morganFormat, {
  skip: (req, res) => {
    // Skip health checks and static files
    return req.path === '/api/health' || req.path.startsWith('/public');
  },
});

/**
 * APP LOGGER for events and errors
 */
export class Logger {
  static info(message, data = null) {
    console.log(`ℹ️  [INFO] ${message}`, data || '');
  }

  static success(message, data = null) {
    console.log(`✅ [SUCCESS] ${message}`, data || '');
  }

  static warn(message, data = null) {
    console.warn(`⚠️  [WARN] ${message}`, data || '');
  }

  static error(message, error = null) {
    console.error(`❌ [ERROR] ${message}`, error?.message || error || '');
    if (error?.stack && process.env.NODE_ENV === 'development') {
      console.error(error.stack);
    }
  }

  static debug(message, data = null) {
    if (process.env.NODE_ENV === 'development') {
      console.log(`🐛 [DEBUG] ${message}`, data || '');
    }
  }
}

export default {
  requestLogger,
  Logger,
};
