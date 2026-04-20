import User from '../models/User.js';
import Booking from '../models/Booking.js';
import Task from '../models/Task.js';
import { checkCompanyAccess } from '../middleware/auth.js';
import { assertUsageWithinPlan } from '../services/planService.js';

/**
 * CREATE EMPLOYEE (Multi-Tenant: auto-assign companyId)
 */
export const createEmployee = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    await assertUsageWithinPlan(req.companyId, 'employees');

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
      companyId: req.companyId,
    });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered for this company' });
    }

    // Create employee user
    const employee = new User({
      name,
      email,
      phone,
      password,
      role: 'employee',
      isActive: true,
      companyId: req.companyId || null, // IMPORTANT: Auto-assign companyId
    });

    await employee.save();

    res.status(201).json({
      employee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        phone: employee.phone,
        role: employee.role,
        isActive: employee.isActive,
        companyId: employee.companyId || null,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET ALL EMPLOYEES (Multi-Tenant: filter by companyId)
 */
export const getAllEmployees = async (req, res) => {
  try {
    const query = { role: 'employee' };

    // IMPORTANT: Filter by companyId
    if (req.companyId) {
      query.companyId = req.companyId;
    }

    const employees = await User.find(query)
      .select('_id name email phone role isActive companyId createdAt')
      .sort({ createdAt: -1 });

    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET EMPLOYEE PROFILE (Multi-Tenant: verify access)
 */
export const getEmployeeProfile = async (req, res) => {
  try {
    const employee = await User.findById(req.user.id);

    if (!employee || employee.role !== 'employee') {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(employee, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Employee does not belong to your company' });
    }

    res.json({
      id: employee._id,
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      role: employee.role,
      isActive: employee.isActive,
      companyId: employee.companyId || null,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * UPDATE EMPLOYEE STATUS (Multi-Tenant: verify access)
 */
export const updateEmployeeStatus = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { isActive } = req.body;

    const employee = await User.findById(employeeId);
    if (!employee || employee.role !== 'employee') {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(employee, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Employee does not belong to your company' });
    }

    const updatedEmployee = await User.findByIdAndUpdate(
      employeeId,
      { isActive },
      { new: true }
    ).select('_id name email phone role isActive companyId');

    res.json(updatedEmployee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET EMPLOYEE DASHBOARD STATS (Multi-Tenant: filter by companyId)
 */
export const getEmployeeDashboardStats = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const query = { assignedTo: employeeId };

    // IMPORTANT: Filter by companyId
    if (req.companyId) {
      query.companyId = req.companyId;
    }

    // Get assigned bookings (leads)
    const totalLeads = await Booking.countDocuments(query);
    const contactedLeads = await Booking.countDocuments({
      ...query,
      status: 'Confirmed',
    });
    const closedLeads = await Booking.countDocuments({
      ...query,
      status: 'Completed',
    });

    // Get pending tasks
    const taskQuery = { assignedTo: employeeId, status: 'pending' };
    if (req.companyId) {
      taskQuery.companyId = req.companyId;
    }
    const pendingTasks = await Task.countDocuments(taskQuery);

    res.json({
      totalLeads,
      contactedLeads,
      closedLeads,
      pendingTasks,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
