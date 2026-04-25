import Admin from '../models/Admin.js';
import Company from '../models/Company.js';
import { signAuthToken } from '../utils/authToken.js';
import { buildPlanLimit } from '../constants/saas.js';
import { resolveUniqueAccountByEmail } from '../utils/accountLookup.js';

/**
 * COMPANY SIGNUP FLOW (Multi-Tenant)
 * 1. Create Company (Pending Approval)
 * 2. Create Admin user for this company
 * 3. Return success message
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
      isActive: false,
      approvalStatus: 'pending',
    });
    await company.save();

    // Create Admin user for this company
    const admin = new Admin({
      email: adminEmail,
      name: adminName,
      password: adminPassword,
      role: 'admin',
      companyId: company._id,
    });
    await admin.save();

    res.status(201).json({
      success: true,
      message: 'Registration successful. Your workspace is awaiting Super Admin approval.',
      company: {
        id: company._id,
        name: company.name,
        email: company.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Signup failed: ' + error.message });
  }
};

/**
 * ADMIN LOGIN (Multi-Tenant)
 * Includes companyId in JWT token
 * Enforces company approval status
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
      await admin.incLoginAttempts();
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Reset failed attempts on successful login
    await admin.resetLoginAttempts();

    // Check if admin is from a company
    let companyInfo = null;
    if (admin.companyId) {
      const company = await Company.findById(admin.companyId);
      if (!company) {
        return res.status(404).json({ message: 'Company not found' });
      }
      
      companyInfo = {
        id: company._id,
        name: company.name,
        isActive: company.isActive,
        approvalStatus: company.approvalStatus,
        subscriptionStatus: company.subscriptionStatus,
      };

      // Superadmins bypass checks
      if (admin.role !== 'superadmin') {
        if (company.approvalStatus === 'pending') {
          return res.status(403).json({ message: 'Your registration is awaiting Super Admin approval.' });
        }
        if (company.approvalStatus === 'rejected') {
          return res.status(403).json({ message: 'Your registration has been rejected. Please contact support.' });
        }
        if (!company.isActive) {
          return res.status(403).json({ message: 'Your company account is currently inactive.' });
        }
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
      company: companyInfo,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id).select('-password').populate('companyId');
    if (!admin) return res.status(404).json({ message: 'Admin not found' });
    res.json(admin);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateAdminProfile = async (req, res) => {
  try {
    const { name } = req.body;
    const admin = await Admin.findById(req.user.id);
    if (!admin) return res.status(404).json({ message: 'Admin not found' });

    if (name) admin.name = name;
    await admin.save();

    const updated = await Admin.findById(req.user.id).select('-password').populate('companyId');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'New passwords do not match' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    const admin = await Admin.findById(req.user.id);
    if (!admin) return res.status(404).json({ message: 'Admin not found' });

    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) return res.status(401).json({ message: 'Current password is incorrect' });

    admin.password = newPassword;
    await admin.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
