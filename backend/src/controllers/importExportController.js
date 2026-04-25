import Lead from '../models/Lead.js';
import Property from '../models/Property.js';
import { buildTenantQuery } from '../utils/tenant.js';
import { calculateLeadScore, determinePriority } from '../services/automationService.js';

// Export leads as CSV
export const exportBookingsCSV = async (req, res) => {
  try {
    const { status, assignedTo, startDate, endDate } = req.query;

    const query = buildTenantQuery(req.companyId);
    
    if (status) query.leadStatus = status;
    if (assignedTo) query.assignedTo = assignedTo;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const leads = await Lead.find(query)
      .populate('assignedTo', 'name email')
      .populate('propertyId', 'title')
      .lean();

    // CSV Headers
    const headers = [
      'Lead ID',
      'Name',
      'Email',
      'Phone',
      'Source',
      'Property',
      'Stage',
      'Status',
      'Priority',
      'Score',
      'Budget',
      'Assigned To',
      'Next Follow-Up',
      'Notes',
      'Created At',
    ];

    // Convert to CSV format
    const csvRows = leads.map(lead => [
      lead._id.toString(),
      `"${(lead.leadName || '').replace(/"/g, '""')}"`,
      lead.leadEmail || '',
      lead.leadPhone || '',
      lead.leadSource || '',
      `"${(lead.propertyId?.title || '').replace(/"/g, '""')}"`,
      lead.leadStage || '',
      lead.leadStatus || '',
      lead.priority || '',
      lead.leadScore || 0,
      lead.budget || '',
      lead.assignedTo?.name || 'Unassigned',
      lead.nextFollowUpDate ? new Date(lead.nextFollowUpDate).toLocaleDateString() : '',
      `"${(lead.notes || '').replace(/"/g, '""')}"`,
      new Date(lead.createdAt).toLocaleDateString(),
    ]);

    // Add header row
    const csv = [headers.join(','), ...csvRows.map(row => row.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="leads-${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Import leads from CSV
export const importBookingsCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file provided' });
    }

    // Parse CSV content
    const csvContent = req.file.buffer.toString('utf-8');
    const lines = csvContent.split('\n').filter(line => line.trim());

    if (lines.length < 2) {
      return res.status(400).json({ message: 'CSV file must have header row and data' });
    }

    const header = parseCSVLine(lines[0]).map(h => h.trim().toLowerCase());

    const requiredFields = ['name', 'phone'];
    const missingFields = requiredFields.filter(
      field => !header.some(h => h.includes(field))
    );

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `Missing required fields: ${missingFields.join(', ')}`,
      });
    }

    // Create index map for easier field access
    const indexMap = {};
    header.forEach((col, idx) => {
      if (col.includes('name')) indexMap.name = idx;
      if (col.includes('email')) indexMap.email = idx;
      if (col.includes('phone')) indexMap.phone = idx;
      if (col.includes('property')) indexMap.property = idx;
      if (col.includes('source')) indexMap.source = idx;
      if (col.includes('budget')) indexMap.budget = idx;
      if (col.includes('notes')) indexMap.notes = idx;
    });

    const issues = [];
    const createdLeads = [];

    // First, let's pre-fetch all properties for this company to optimize finding them
    const companyProperties = await Property.find({ companyId: req.companyId }).lean();
    const defaultProperty = companyProperties.length > 0 ? companyProperties[0] : null;

    // Parse data rows
    for (let i = 1; i < lines.length; i++) {
      try {
        const values = parseCSVLine(lines[i]);

        const name = values[indexMap.name]?.trim();
        const phone = values[indexMap.phone]?.trim();
        const propertyTitle = indexMap.property !== undefined ? values[indexMap.property]?.trim() : '';
        const email = indexMap.email !== undefined ? values[indexMap.email]?.trim() : `${phone}@example.com`;

        if (!name || !phone) {
          issues.push(`Row ${i + 1}: Missing required fields (Name, Phone)`);
          continue;
        }

        // Find property by title or use default
        let propertyId = defaultProperty?._id;
        if (propertyTitle) {
          const matchedProperty = companyProperties.find(p => p.title.toLowerCase() === propertyTitle.toLowerCase());
          if (matchedProperty) {
            propertyId = matchedProperty._id;
          } else {
            issues.push(`Row ${i + 1}: Property "${propertyTitle}" not found - using default property reference`);
          }
        }
        
        if (!propertyId) {
            issues.push(`Row ${i + 1}: Cannot import lead without any active properties in the system.`);
            continue;
        }

        // Create lead
        const lead = new Lead({
          companyId: req.companyId,
          leadName: name,
          leadEmail: email,
          leadPhone: phone,
          propertyId: propertyId,
          leadSource: indexMap.source !== undefined && values[indexMap.source] ? values[indexMap.source].trim() : 'Other',
          budget: indexMap.budget !== undefined ? Number(values[indexMap.budget]) || 0 : 0,
          notes: indexMap.notes !== undefined ? values[indexMap.notes]?.trim() : '',
          leadStage: 'Initial Interest',
          leadStatus: 'New',
        });

        // Calculate score
        lead.leadScore = calculateLeadScore(lead);
        lead.priority = determinePriority(lead.leadScore);

        await lead.save();
        createdLeads.push(lead._id);
      } catch (error) {
        issues.push(`Row ${i + 1}: ${error.message}`);
      }
    }

    res.status(201).json({
      message: `Successfully imported ${createdLeads.length} leads`,
      imported: createdLeads.length,
      issues,
      total: lines.length - 1,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Helper function to parse CSV line (handles quotes)
function parseCSVLine(line) {
  const result = [];
  let current = '';
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (insideQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

// Get import template
export const getImportTemplate = (req, res) => {
  try {
    const headers = [
      'Name',
      'Email',
      'Phone',
      'Property',
      'Source',
      'Budget',
      'Notes',
    ];

    const sampleData = [
      ['John Doe', 'john@example.com', '1234567890', 'Modern Apartment', 'Website', '5000000', 'Interested in a 2BHK'],
    ];

    const csv = [headers.join(','), ...sampleData.map(row => row.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="leads-import-template.csv"');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get export statistics
export const getExportStats = async (req, res) => {
  try {
    const companyFilter = { companyId: req.companyId };
    
    const totalLeads = await Lead.countDocuments(companyFilter);
    const byStatus = await Lead.aggregate([
      { $match: companyFilter },
      {
        $group: {
          _id: '$leadStatus',
          count: { $sum: 1 },
        },
      },
    ]);

    const byPriority = await Lead.aggregate([
      { $match: companyFilter },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      total: totalLeads,
      byStatus: Object.fromEntries(byStatus.map(s => [s._id, s.count])),
      byPriority: Object.fromEntries(byPriority.map(p => [p._id, p.count])),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
