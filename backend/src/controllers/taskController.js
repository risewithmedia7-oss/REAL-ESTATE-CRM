import Task from '../models/Task.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import mongoose from 'mongoose';
import { checkCompanyAccess } from '../middleware/auth.js';

/**
 * CREATE TASK (Multi-Tenant: auto-assign companyId)
 */
export const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, relatedLeadId, dueDate } = req.body;

    if (!title || !assignedTo) {
      return res.status(400).json({ message: 'Title and assignedTo are required' });
    }

    // Verify employee exists
    const employee = await User.findById(assignedTo);
    if (!employee || employee.role !== 'employee') {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // IMPORTANT: Verify employee belongs to same company
    if (req.companyId && !checkCompanyAccess(employee, req.companyId)) {
      return res.status(403).json({ message: 'Employee does not belong to your company' });
    }

    const task = new Task({
      title,
      description,
      assignedTo,
      relatedLeadId: relatedLeadId || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      status: 'pending',
      createdBy: req.user.id, // Admin ID
      companyId: req.companyId || null, // IMPORTANT: Auto-assign companyId
    });

    await task.save();

    // CREATE NOTIFICATION for the assigned employee
    await Notification.createNotification({
      userId: assignedTo,
      companyId: req.companyId,
      type: 'task_assigned',
      title: 'New Task Assigned',
      message: `You have been assigned a new task: ${title}`,
      actionUrl: `/employee/tasks/${task._id}`,
      priority: 'normal',
    });

    await task.populate('assignedTo', 'name email');
    await task.populate('createdBy', 'name email');
    await task.populate('relatedLeadId');

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET ALL TASKS (Multi-Tenant: filter by companyId)
 */
export const getAllTasks = async (req, res) => {
  try {
    const query = {};

    if (req.companyId) {
      query.companyId = req.companyId;
    }

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('relatedLeadId')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET EMPLOYEE TASKS (Multi-Tenant: filter by companyId)
 */
export const getEmployeeTasks = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const query = { assignedTo: employeeId };

    if (req.companyId) {
      query.companyId = req.companyId;
    }

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('relatedLeadId')
      .sort({ dueDate: 1, createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET TASK BY ID (Multi-Tenant: verify access)
 */
export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('relatedLeadId');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(task, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Task does not belong to your company' });
    }

    // Employee can only view their own tasks
    const isAssignedEmployee = task.assignedTo._id.toString() === req.user.id;
    const isAdmin = req.user.type === 'admin';

    if (!isAdmin && !isAssignedEmployee) {
      return res.status(403).json({ message: 'You do not have permission to view this task' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * UPDATE TASK STATUS (Multi-Tenant: verify access)
 */
export const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const taskId = req.params.id;

    if (!['pending', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(task, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Task does not belong to your company' });
    }

    // RBAC: Only assigned employee or admin can update
    const isAssignedEmployee = task.assignedTo.toString() === req.user.id;
    const isAdmin = req.user.type === 'admin';

    if (!isAdmin && !isAssignedEmployee) {
      return res.status(403).json({ message: 'You do not have permission to update this task' });
    }

    const updatedTask = await Task.findByIdAndUpdate(
      taskId,
      { status },
      { new: true }
    )
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('relatedLeadId');

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * UPDATE TASK (Multi-Tenant: verify access)
 */
export const updateTask = async (req, res) => {
  try {
    const { title, description, assignedTo, relatedLeadId, dueDate, status } = req.body;
    const taskId = req.params.id;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(task, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Task does not belong to your company' });
    }

    const updateData = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (assignedTo) {
      // Verify new employee belongs to same company
      const employee = await User.findById(assignedTo);
      if (!employee || employee.role !== 'employee') {
        return res.status(404).json({ message: 'Employee not found' });
      }
      if (req.companyId && !checkCompanyAccess(employee, req.companyId)) {
        return res.status(403).json({ message: 'Employee does not belong to your company' });
      }
      updateData.assignedTo = assignedTo;
    }
    if (relatedLeadId) updateData.relatedLeadId = relatedLeadId;
    if (dueDate) updateData.dueDate = new Date(dueDate);
    if (status) updateData.status = status;

    const updatedTask = await Task.findByIdAndUpdate(taskId, updateData, { new: true })
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('relatedLeadId');

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * DELETE TASK (Multi-Tenant: verify access)
 */
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(task, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Task does not belong to your company' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET TASKS BY STATUS (Multi-Tenant: filter by companyId)
 */
export const getTasksByStatus = async (req, res) => {
  try {
    const { status } = req.query;
    const employeeId = req.user.id;

    if (!['pending', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const query = {
      assignedTo: employeeId,
      status,
    };

    if (req.companyId) {
      query.companyId = req.companyId;
    }

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('relatedLeadId')
      .sort({ dueDate: 1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
