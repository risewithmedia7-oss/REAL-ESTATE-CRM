import express from 'express';
import {
  createTask,
  getAllTasks,
  getEmployeeTasks,
  getTaskById,
  updateTaskStatus,
  updateTask,
  deleteTask,
  getTasksByStatus,
} from '../controllers/taskController.js';
import { authenticate, requireAdmin, requireEmployee, requireCompanyAccess, requireActiveCompany } from '../middleware/auth.js';

const router = express.Router();

// ════════════════════════════════════════════════════════════
// APPLY CORE MIDDLEWARE
// All routes require authentication, company access, and active company
// ════════════════════════════════════════════════════════════
router.use(authenticate);
router.use(requireCompanyAccess);
router.use(requireActiveCompany);

// ════════════════════════════════════════════════════════════
// ADMIN ROUTES
// ════════════════════════════════════════════════════════════
router.post('/', requireAdmin, createTask);
router.get('/', requireAdmin, getAllTasks);
router.put('/:id', requireAdmin, updateTask);
router.delete('/:id', requireAdmin, deleteTask);

// ════════════════════════════════════════════════════════════
// EMPLOYEE ROUTES
// ════════════════════════════════════════════════════════════
router.get('/my-tasks', requireEmployee, getEmployeeTasks);
router.get('/by-status', requireEmployee, getTasksByStatus);
router.get('/:id', getTaskById);
router.put('/:id/status', updateTaskStatus);

export default router;
