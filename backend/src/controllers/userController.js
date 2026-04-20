import User from '../models/User.js';
import Company from '../models/Company.js';
import { signAuthToken } from '../utils/authToken.js';
import { idsEqual } from '../utils/tenant.js';
import { resolveUniqueAccountByEmail } from '../utils/accountLookup.js';

export const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword, companyId, role } = req.body;

    if (!name || !email || !phone || !password || !confirmPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    let finalCompanyId = companyId || null;
    if (companyId) {
      const company = await Company.findById(companyId);
      if (!company || !company.isActive) {
        return res.status(400).json({ message: 'Invalid or inactive company' });
      }
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
      companyId: finalCompanyId,
    });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered for this company' });
    }

    const user = new User({ 
      name, 
      email, 
      phone, 
      password,
      role: role === 'seller' ? 'seller' : 'client',
      companyId: finalCompanyId,
    });
    await user.save();

    const token = signAuthToken(user, 'user', { expiresIn: '30d' });

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        companyId: finalCompanyId || null,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed: ' + error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const { account: user, ambiguous } = await resolveUniqueAccountByEmail(User, email);
    if (ambiguous) {
      return res.status(409).json({
        message: 'Multiple accounts exist for this email. Please contact your company administrator.',
      });
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check if user's company is active (if assigned)
    if (user.companyId) {
      const company = await Company.findById(user.companyId);
      if (!company || !company.isActive) {
        return res.status(403).json({ message: 'Company is inactive' });
      }
    }

    const token = signAuthToken(user, 'user', { expiresIn: '30d' });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        companyId: user.companyId || null,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed: ' + error.message });
  }
};
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('inquiries');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (req.companyId && user.companyId && !idsEqual(user.companyId, req.companyId)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile: ' + error.message });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const { name, phone, city, preferences } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (req.companyId && user.companyId && !idsEqual(user.companyId, req.companyId)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (city !== undefined) user.city = city;
    if (preferences !== undefined) user.preferences = preferences;

    await user.save();

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile: ' + error.message });
  }
};
