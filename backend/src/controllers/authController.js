import Admin from '../models/Admin.js';
import Company from '../models/Company.js';
import { signAuthToken } from '../utils/authToken.js';
import { buildPlanLimit } from '../constants/saas.js';
import { resolveUniqueAccountByEmail } from '../utils/accountLookup.js';

/**
 * COMPANY SIGNUP FLOW (Multi-Tenant)
 * 1. Create Company
 * 2. Create Admin user for this company
 * 3. Return JWT with companyId
 */
export const signupCompany = async (req, res) => {
  try {
    const { companyName, companyEmail, phoneNumber, adminName, adminEmail, adminPassword } = req.body;

    if (!companyName || !companyEmail || !adminName || !adminEmail || !adminPassword) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Check if company already exists
    const existingCompany = await Company.findOne({ email: companyEmail });
    if (existingCompany) {
      return res.status(400).json({ message: 'Company already registered' });
    }

    // Check if admin email already exists
    const existingAdmin = await Admin.findOne({ email: adminEmail });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin email already in use' });
    }

    // Create Company
    const company = new Company({
      name: companyName,
      email: companyEmail,
      phone: phoneNumber,
      plan: 'free',
      planLimit: buildPlanLimit('free'),
      isActive: true,
    });
    await company.save();

    // Create Admin user for this company
    const admin = new Admin({
      email: adminEmail,
      name: adminName,
      password: adminPassword,
      role: 'admin', // Company admin (not superadmin)
      companyId: company._id,
    });
    await admin.save();

    const token = signAuthToken(admin, 'admin');

    res.status(201).json({
      message: 'Company and admin created successfully',
      token,
      company: {
        id: company._id,
        name: company.name,
        email: company.email,
        plan: company.plan,
      },
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Signup failed: ' + error.message });
  }
};

/**
 * ADMIN LOGIN (Multi-Tenant)
 * Includes companyId in JWT token
 */
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const { account: admin, ambiguous } = await resolveUniqueAccountByEmail(Admin, email);
    if (ambiguous) {
      return res.status(409).json({
        message: 'Multiple admin accounts exist for this email. Please contact support.',
      });
    }

    if (!admin) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check if account is locked
    if (admin.isLocked()) {
      return res.status(403).json({ 
        message: 'Account locked due to too many failed login attempts. Try again in 30 minutes.' 
      });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      // Increment failed attempts and potentially lock account
      await admin.incLoginAttempts();
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Reset failed attempts on successful login
    await admin.resetLoginAttempts();

    // Check if admin is from an active company (if companyId exists)
    if (admin.companyId) {
      const company = await Company.findById(admin.companyId);
      if (!company || !company.isActive) {
        return res.status(403).json({ message: 'Company is inactive' });
      }
    }

    const token = signAuthToken(admin, 'admin');

    res.json({
      success: true,
      message: 'Login successful',
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        companyId: admin.companyId || null,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const registerAdmin = async (req, res) => {
  try {
    return res.status(403).json({ message: 'Public admin registration is disabled. Contact system administrator.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
