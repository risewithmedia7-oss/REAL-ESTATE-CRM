import AutomationRule from '../models/AutomationRule.js';
import User from '../models/User.js';
import { buildTenantQuery, assertTenantAccess, assertValidObjectId } from '../utils/tenant.js';
import { sendSuccess, sendError } from '../utils/response.js';

// ════════════════════════════════════════════════════════════
// CREATE AUTOMATION RULE
// ════════════════════════════════════════════════════════════
export const createAutomationRule = async (req, res) => {
  try {
    const { name, description, trigger, triggerValue, action, actionValue } = req.body;

    // Validation
    if (!name || !trigger || !action) {
      return sendError(res, 400, 'Name, trigger, and action are required');
    }

    // Validate action value for certain actions
    if (action === 'assign') {
      assertValidObjectId(actionValue, 'actionValue');
      const employee = await User.findById(actionValue);
      
      // CRITICAL: Verify employee belongs to the same company
      if (!employee || employee.companyId?.toString() !== req.companyId.toString()) {
        return sendError(res, 400, 'Invalid employee ID or employee not in your company');
      }
      
      if (employee.role !== 'employee') {
        return sendError(res, 400, 'Selected user must be an employee');
      }
    }

    // CRITICAL: Add companyId to new rule on creation
    const rule = new AutomationRule({
      companyId: req.companyId,  // ✅ NOW ENFORCED
      createdBy: req.user.id,
      name,
      description,
      trigger,
      triggerValue,
      action,
      actionValue,
      isActive: true,
    });

    await rule.save();
    const populated = await rule.populate('createdBy', 'email name');

    return sendSuccess(res, 201, 'Automation rule created', populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ════════════════════════════════════════════════════════════
// GET ALL AUTOMATION RULES (COMPANY FILTERED)
// ════════════════════════════════════════════════════════════
export const getAllAutomationRules = async (req, res) => {
  try {
    // CRITICAL: Filter by companyId - only return this company's rules
    const query = buildTenantQuery(req.companyId);

    const rules = await AutomationRule.find(query)
      .populate('createdBy', 'email name')
      .sort({ createdAt: -1 });

    return sendSuccess(res, 200, 'Automation rules retrieved', rules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ════════════════════════════════════════════════════════════
// GET RULES BY TRIGGER (COMPANY FILTERED)
// ════════════════════════════════════════════════════════════
export const getRulesByTrigger = async (req, res) => {
  try {
    const { trigger } = req.params;

    const validTriggers = ['new_lead', 'status_change', 'inactivity', 'lead_score'];
    if (!validTriggers.includes(trigger)) {
      return sendError(res, 400, 'Invalid trigger type');
    }

    // CRITICAL: Filter by both trigger AND companyId
    const query = buildTenantQuery(req.companyId, { trigger });

    const rules = await AutomationRule.find(query)
      .populate('createdBy', 'email name');

    return sendSuccess(res, 200, 'Rules retrieved by trigger', rules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ════════════════════════════════════════════════════════════
// GET SINGLE AUTOMATION RULE (COMPANY VERIFIED)
// ════════════════════════════════════════════════════════════
export const getAutomationRuleById = async (req, res) => {
  try {
    assertValidObjectId(req.params.id, 'ruleId');

    const rule = await AutomationRule.findById(req.params.id).populate('createdBy', 'email name');

    // CRITICAL: Verify rule belongs to user's company
    assertTenantAccess(rule, req.companyId, 'Rule not found or access denied');

    return sendSuccess(res, 200, 'Rule retrieved', rule);
  } catch (error) {
    if (error.statusCode) {
      return sendError(res, error.statusCode, error.message);
    }
    res.status(500).json({ message: error.message });
  }
};

// ════════════════════════════════════════════════════════════
// UPDATE AUTOMATION RULE (COMPANY VERIFIED)
// ════════════════════════════════════════════════════════════
export const updateAutomationRule = async (req, res) => {
  try {
    const { name, description, trigger, triggerValue, action, actionValue, isActive } = req.body;

    assertValidObjectId(req.params.id, 'ruleId');
    
    const rule = await AutomationRule.findById(req.params.id);

    // CRITICAL: Verify rule belongs to user's company
    assertTenantAccess(rule, req.companyId, 'Rule not found or access denied');

    // Validate action value if changing
    if (actionValue && action === 'assign') {
      assertValidObjectId(actionValue, 'actionValue');
      const employee = await User.findById(actionValue);
      
      // CRITICAL: Verify employee belongs to the same company
      if (!employee || employee.companyId?.toString() !== req.companyId.toString()) {
        return sendError(res, 400, 'Invalid employee ID or employee not in your company');
      }
      
      if (employee.role !== 'employee') {
        return sendError(res, 400, 'Selected user must be an employee');
      }
    }

    // Update allowed fields
    if (name) rule.name = name;
    if (description !== undefined) rule.description = description;
    if (trigger) rule.trigger = trigger;
    if (triggerValue !== undefined) rule.triggerValue = triggerValue;
    if (action) rule.action = action;
    if (actionValue !== undefined) rule.actionValue = actionValue;
    if (isActive !== undefined) rule.isActive = isActive;

    await rule.save();
    const updated = await rule.populate('createdBy', 'email name');

    return sendSuccess(res, 200, 'Rule updated', updated);
  } catch (error) {
    if (error.statusCode) {
      return sendError(res, error.statusCode, error.message);
    }
    res.status(500).json({ message: error.message });
  }
};

// ════════════════════════════════════════════════════════════
// DELETE AUTOMATION RULE (COMPANY VERIFIED)
// ════════════════════════════════════════════════════════════
export const deleteAutomationRule = async (req, res) => {
  try {
    assertValidObjectId(req.params.id, 'ruleId');

    const rule = await AutomationRule.findById(req.params.id);

    // CRITICAL: Verify rule belongs to user's company
    assertTenantAccess(rule, req.companyId, 'Rule not found or access denied');

    await AutomationRule.findByIdAndDelete(req.params.id);

    return sendSuccess(res, 200, 'Rule deleted successfully');
  } catch (error) {
    if (error.statusCode) {
      return sendError(res, error.statusCode, error.message);
    }
    res.status(500).json({ message: error.message });
  }
};

// ════════════════════════════════════════════════════════════
// TOGGLE RULE STATUS (COMPANY VERIFIED)
// ════════════════════════════════════════════════════════════
export const toggleRuleStatus = async (req, res) => {
  try {
    assertValidObjectId(req.params.id, 'ruleId');

    const rule = await AutomationRule.findById(req.params.id);

    // CRITICAL: Verify rule belongs to user's company
    assertTenantAccess(rule, req.companyId, 'Rule not found or access denied');

    rule.isActive = !rule.isActive;
    await rule.save();
    const updated = await rule.populate('createdBy', 'email name');

    return sendSuccess(res, 200, 'Rule status toggled', updated);
  } catch (error) {
    if (error.statusCode) {
      return sendError(res, error.statusCode, error.message);
    }
    res.status(500).json({ message: error.message });
  }
};
