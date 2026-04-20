/**
 * Centralized Credentials Configuration
 * 
 * This file manages all application credentials for admins and employees.
 * Passwords are stored in environment variables (.env files) for security.
 * 
 * ⚠️ SECURITY WARNING:
 * - NEVER commit actual passwords to version control
 * - Always use environment variables for sensitive data
 * - Use strong, unique passwords in production
 * - Consider using a secrets management service (AWS Secrets Manager, HashiCorp Vault, etc.)
 */

import dotenv from 'dotenv';

dotenv.config();

/**
 * ADMIN CREDENTIALS
 * Used for system administrators with full access
 */
export const ADMIN_CREDENTIALS = {
  email: process.env.ADMIN_EMAIL || 'admin@estateluxeglow.com',
  password: process.env.ADMIN_PASSWORD || 'admin_password_123',
  name: 'Default Admin',
  role: 'superadmin',
};

/**
 * EMPLOYEE DEFAULT CREDENTIALS
 * Used for sample employee creation and initial setup
 * Should be changed after first login
 */
export const EMPLOYEE_CREDENTIALS = {
  defaultPassword: process.env.EMPLOYEE_DEFAULT_PASSWORD || 'Employee@123',
  role: 'employee',
};

/**
 * SAMPLE EMPLOYEES
 * Pre-configured employees for development/testing
 * Each has a unique email but shares the default password initially
 */
export const SAMPLE_EMPLOYEES = [
  {
    name: 'John Smith',
    email: 'john.smith@estateluxeglow.com',
    phone: '+1-555-0101',
    password: EMPLOYEE_CREDENTIALS.defaultPassword,
    role: EMPLOYEE_CREDENTIALS.role,
    isActive: true,
  },
  {
    name: 'Sarah Johnson',
    email: 'sarah.johnson@estateluxeglow.com',
    phone: '+1-555-0102',
    password: EMPLOYEE_CREDENTIALS.defaultPassword,
    role: EMPLOYEE_CREDENTIALS.role,
    isActive: true,
  },
  {
    name: 'Michael Davis',
    email: 'michael.davis@estateluxeglow.com',
    phone: '+1-555-0103',
    password: EMPLOYEE_CREDENTIALS.defaultPassword,
    role: EMPLOYEE_CREDENTIALS.role,
    isActive: true,
  },
  {
    name: 'Emily Wilson',
    email: 'emily.wilson@estateluxeglow.com',
    phone: '+1-555-0104',
    password: EMPLOYEE_CREDENTIALS.defaultPassword,
    role: EMPLOYEE_CREDENTIALS.role,
    isActive: true,
  },
  {
    name: 'Robert Brown',
    email: 'robert.brown@estateluxeglow.com',
    phone: '+1-555-0105',
    password: EMPLOYEE_CREDENTIALS.defaultPassword,
    role: EMPLOYEE_CREDENTIALS.role,
    isActive: true,
  },
];

/**
 * Get admin credentials
 * @returns {Object} Admin credentials object
 */
export const getAdminCredentials = () => {
  return { ...ADMIN_CREDENTIALS };
};

/**
 * Get sample employees
 * @returns {Array} Array of sample employee objects
 */
export const getSampleEmployees = () => {
  return SAMPLE_EMPLOYEES.map(emp => ({ ...emp }));
};

/**
 * Get default employee password
 * @returns {string} Default employee password
 */
export const getEmployeeDefaultPassword = () => {
  return EMPLOYEE_CREDENTIALS.defaultPassword;
};

export default {
  ADMIN_CREDENTIALS,
  EMPLOYEE_CREDENTIALS,
  SAMPLE_EMPLOYEES,
  getAdminCredentials,
  getSampleEmployees,
  getEmployeeDefaultPassword,
};
