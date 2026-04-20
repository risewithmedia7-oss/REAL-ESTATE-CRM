import AuditLog from '../models/AuditLog.js';

/**
 * Get audit logs with filtering
 */
export const getAuditLogs = async (req, res) => {
  try {
    const {
      userId,
      action,
      entity,
      startDate,
      endDate,
      severity,
      status,
      limit = 100,
      skip = 0,
    } = req.query;

    // Build query
    const query = {};

    // Multi-tenant: only own company's logs
    if (req.user?.companyId) {
      query.companyId = req.user.companyId;
    }

    if (userId) query.userId = userId;
    if (action) query.action = action;
    if (entity) query.entity = entity;
    if (severity) query.severity = severity;
    if (status) query.status = status;

    // Date range filter
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Execute query
    const logs = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .skip(Math.max(0, parseInt(skip) || 0))
      .limit(Math.min(parseInt(limit) || 100, 1000)) // Max 1000
      .lean();

    // Get total count
    const total = await AuditLog.countDocuments(query);

    res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        total,
        skip: parseInt(skip) || 0,
        limit: parseInt(limit) || 100,
        pages: Math.ceil(total / (parseInt(limit) || 100)),
      },
    });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch audit logs',
      error: error.message,
    });
  }
};

/**
 * Get single audit log
 */
export const getAuditLogById = async (req, res) => {
  try {
    const { id } = req.params;

    const log = await AuditLog.findById(id).lean();
    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Audit log not found',
      });
    }

    // Check company ownership
    if (req.user?.companyId && log.companyId?.toString() !== req.user.companyId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    res.status(200).json({
      success: true,
      data: log,
    });
  } catch (error) {
    console.error('Error fetching audit log:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch audit log',
      error: error.message,
    });
  }
};

/**
 * Search audit logs
 */
export const searchAuditLogs = async (req, res) => {
  try {
    const { query, limit = 50, skip = 0 } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required',
      });
    }

    const results = await AuditLog.collection
      .find(
        {
          $text: { $search: query },
          ...(req.user?.companyId && { companyId: req.user.companyId }),
        },
        {
          score: { $meta: 'textScore' },
        }
      )
      .sort({ score: { $meta: 'textScore' } })
      .skip(Math.max(0, parseInt(skip) || 0))
      .limit(Math.min(parseInt(limit) || 50, 500))
      .toArray();

    res.status(200).json({
      success: true,
      data: results,
      count: results.length,
    });
  } catch (error) {
    console.error('Error searching audit logs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search audit logs',
      error: error.message,
    });
  }
};

/**
 * Get user activity summary
 */
export const getUserActivitySummary = async (req, res) => {
  try {
    const { userId, daysBack = 30 } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId is required',
      });
    }

    const startDate = new Date(Date.now() - (parseInt(daysBack) || 30) * 24 * 60 * 60 * 1000);

    // Get all user logs in time period
    const logs = await AuditLog.find({
      userId,
      companyId: req.user?.companyId,
      createdAt: { $gte: startDate },
    })
      .sort({ createdAt: -1 })
      .lean();

    // Aggregate stats
    const stats = {
      totalActions: logs.length,
      lastActivity: logs[0]?.createdAt || null,
      actionBreakdown: {},
      failureCount: 0,
      criticalActions: [],
    };

    logs.forEach((log) => {
      // Count actions
      stats.actionBreakdown[log.action] = (stats.actionBreakdown[log.action] || 0) + 1;

      // Count failures
      if (log.status === 'failure') stats.failureCount++;

      // Track critical actions
      if (['high', 'critical'].includes(log.severity)) {
        stats.criticalActions.push({
          action: log.action,
          entity: log.entity,
          timestamp: log.createdAt,
          severity: log.severity,
        });
      }
    });

    res.status(200).json({
      success: true,
      userId,
      daysBack: parseInt(daysBack) || 30,
      data: stats,
    });
  } catch (error) {
    console.error('Error getting user activity summary:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user activity summary',
      error: error.message,
    });
  }
};

/**
 * Get audit statistics
 */
export const getAuditStatistics = async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const stats = await AuditLog.getStats(req.user?.companyId, parseInt(days) || 30);

    res.status(200).json({
      success: true,
      days: parseInt(days) || 30,
      data: stats,
    });
  } catch (error) {
    console.error('Error getting audit statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get audit statistics',
      error: error.message,
    });
  }
};

/**
 * Get high severity alerts
 */
export const getHighSeverityAlerts = async (req, res) => {
  try {
    const { hoursBack = 24, limit = 100 } = req.query;

    const alerts = await AuditLog.collection
      .find({
        severity: { $in: ['high', 'critical'] },
        createdAt: {
          $gte: new Date(Date.now() - (parseInt(hoursBack) || 24) * 60 * 60 * 1000),
        },
        ...(req.user?.companyId && { companyId: req.user.companyId }),
      })
      .sort({ createdAt: -1 })
      .limit(Math.min(parseInt(limit) || 100, 1000))
      .toArray();

    res.status(200).json({
      success: true,
      hoursBack: parseInt(hoursBack) || 24,
      count: alerts.length,
      data: alerts,
    });
  } catch (error) {
    console.error('Error getting high severity alerts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get alerts',
      error: error.message,
    });
  }
};

/**
 * Get login attempts (for security monitoring)
 */
export const getLoginAttempts = async (req, res) => {
  try {
    const { days = 7, email } = req.query;

    let query = {
      action: 'LOGIN',
      companyId: req.user?.companyId,
      createdAt: {
        $gte: new Date(Date.now() - (parseInt(days) || 7) * 24 * 60 * 60 * 1000),
      },
    };

    if (email) {
      query.userEmail = email;
    }

    const attempts = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .lean();

    // Group by email and status
    const summary = {};
    attempts.forEach((log) => {
      if (!summary[log.userEmail]) {
        summary[log.userEmail] = {
          email: log.userEmail,
          successCount: 0,
          failureCount: 0,
          lastSuccess: null,
          lastFailure: null,
        };
      }

      if (log.status === 'success') {
        summary[log.userEmail].successCount++;
        if (!summary[log.userEmail].lastSuccess || log.createdAt > summary[log.userEmail].lastSuccess) {
          summary[log.userEmail].lastSuccess = log.createdAt;
        }
      } else {
        summary[log.userEmail].failureCount++;
        if (!summary[log.userEmail].lastFailure || log.createdAt > summary[log.userEmail].lastFailure) {
          summary[log.userEmail].lastFailure = log.createdAt;
        }
      }
    });

    res.status(200).json({
      success: true,
      days: parseInt(days) || 7,
      totalAttempts: attempts.length,
      summary: Object.values(summary),
      details: attempts,
    });
  } catch (error) {
    console.error('Error getting login attempts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get login attempts',
      error: error.message,
    });
  }
};

/**
 * Export audit logs (CSV)
 */
export const exportAuditLogs = async (req, res) => {
  try {
    const { startDate, endDate, action, entity } = req.query;

    const query = {
      companyId: req.user?.companyId,
    };

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    if (action) query.action = action;
    if (entity) query.entity = entity;

    const logs = await AuditLog.find(query).lean();

    // Convert to CSV
    const headers = [
      'Timestamp',
      'User Email',
      'Action',
      'Entity',
      'Status',
      'Severity',
      'IP Address',
      'Description',
    ];
    const csv = [
      headers.join(','),
      ...logs.map((log) =>
        [
          log.createdAt?.toISOString() || '',
          log.userEmail || '',
          log.action || '',
          log.entity || '',
          log.status || '',
          log.severity || '',
          log.ipAddress || '',
          `"${(log.description || '').replace(/"/g, '""')}"`,
        ].join(',')
      ),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv;charset=utf-8;');
    res.setHeader(
      'Content-Disposition',
      `attachment;filename=audit-logs-${new Date().toISOString()}.csv`
    );
    res.send(csv);
  } catch (error) {
    console.error('Error exporting audit logs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export audit logs',
      error: error.message,
    });
  }
};
