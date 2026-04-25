import AutomationRule from '../models/AutomationRule.js';
import Lead from '../models/Lead.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

/**
 * Automation Engine
 * Processes triggers and executes corresponding actions
 */
export const processAutomation = async (trigger, entityData) => {
  try {
    const { companyId } = entityData;
    if (!companyId) return;

    // 1. Find all active rules for this trigger and company
    const rules = await AutomationRule.find({
      companyId,
      trigger,
      isActive: true,
    });

    if (rules.length === 0) return;

    for (const rule of rules) {
      try {
        await executeRule(rule, entityData);
      } catch (err) {
        console.error(`Error executing automation rule ${rule._id}:`, err);
      }
    }
  } catch (error) {
    console.error('Automation Engine Error:', error);
  }
};

/**
 * Execute a specific rule
 */
const executeRule = async (rule, data) => {
  let shouldExecute = true;

  // 2. Filter by triggerValue if applicable
  if (rule.trigger === 'status_change' && rule.triggerValue) {
    if (data.leadStatus !== rule.triggerValue && data.leadStage !== rule.triggerValue) {
      shouldExecute = false;
    }
  }

  if (rule.trigger === 'lead_score' && rule.triggerValue) {
    if ((data.leadScore || 0) < parseInt(rule.triggerValue)) {
      shouldExecute = false;
    }
  }

  if (!shouldExecute) return;

  // 3. Execute Action
  const leadId = data._id || data.id;

  switch (rule.action) {
    case 'assign':
      if (rule.actionValue) {
        await Lead.findByIdAndUpdate(leadId, { assignedTo: rule.actionValue });
        
        // Notify the new owner
        await Notification.createNotification({
          userId: rule.actionValue,
          companyId: rule.companyId,
          type: 'task_assigned',
          title: 'Auto-Assigned Lead',
          message: `Lead ${data.leadName || 'Unknown'} has been automatically assigned to you via rule: ${rule.name}`,
          actionUrl: `/admin/leads/${leadId}`,
          priority: 'normal',
        });
      }
      break;

    case 'notify':
      // Notify the creator of the rule (usually admin)
      await Notification.createNotification({
        userId: rule.createdBy,
        companyId: rule.companyId,
        type: 'system_alert',
        title: `Automation: ${rule.name}`,
        message: rule.actionValue || `Automation rule triggered for ${data.leadName || 'a lead'}.`,
        actionUrl: `/admin/leads/${leadId}`,
        priority: 'normal',
      });
      break;

    case 'update_status':
      if (rule.actionValue) {
        await Lead.findByIdAndUpdate(leadId, { leadStatus: rule.actionValue });
      }
      break;

    case 'send_reminder':
      // This would normally trigger an email via Nodemailer
      // For now, we'll just log it and create a notification
      console.log(`[Automation] Sending reminder for lead ${leadId} via rule ${rule._id}`);
      break;
  }

  // 4. Update rule execution stats
  rule.executionCount = (rule.executionCount || 0) + 1;
  rule.lastExecuted = new Date();
  await rule.save();
};

export default {
  processAutomation,
};
