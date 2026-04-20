import Booking from '../models/Booking.js';
import Property from '../models/Property.js';
import User from '../models/User.js';
import { buildTenantQuery } from '../utils/tenant.js';
import { calculateLeadScore, determinePriority } from '../services/automationService.js';

// Export bookings as CSV
export const exportBookingsCSV = async (req, res) => {
  try {
    const { status, assignedTo, startDate, endDate } = req.query;

    // CRITICAL: Start with companyId filter
    const query = buildTenantQuery(req.companyId);
    
    if (status) query.status = status;
    if (assignedTo) query.assignedTo = assignedTo;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const bookings = await Booking.find(query)
      .populate('assignedTo', 'name email')
      .populate('propertyId', 'title')
      .lean();

    // CSV Headers
    const headers = [
      'Booking ID',
      'Name',
      'Email',
      'Phone',
      'Property',
      'Date',
      'Time Slot',
      'Status',
      'Priority',
      'Score',
      'Assigned To',
      'Next Follow-Up',
      'Notes',
      'Created At',
    ];

    // Convert to CSV format
    const csvRows = bookings.map(booking => [
      booking._id.toString(),
      booking.userName,
      booking.userEmail,
      booking.userPhone,
      booking.propertyTitle,
      new Date(booking.date).toLocaleDateString(),
      booking.timeSlot,
      booking.status,
      booking.priority,
      booking.score,
      booking.assignedTo?.name || 'Unassigned',
      booking.nextFollowUpDate ? new Date(booking.nextFollowUpDate).toLocaleDateString() : '',
      `"${(booking.notes || '').replace(/"/g, '""')}"`,
      new Date(booking.createdAt).toLocaleDateString(),
    ]);

    // Add header row
    const csv = [headers.join(','), ...csvRows.map(row => row.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="bookings-${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Import bookings from CSV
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

    // Parse header mapping (simple approach - expect standard order)
    const header = lines[0].split(',').map(h => h.trim());

    const requiredFields = ['Name', 'Phone', 'Property'];
    const missingFields = requiredFields.filter(
      field => !header.some(h => h.toLowerCase().includes(field.toLowerCase()))
    );

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `Missing required fields: ${missingFields.join(', ')}`,
      });
    }

    // Create index map for easier field access
    const indexMap = {};
    header.forEach((col, idx) => {
      const lowerCol = col.toLowerCase().trim();
      if (lowerCol.includes('name')) indexMap.name = idx;
      if (lowerCol.includes('email')) indexMap.email = idx;
      if (lowerCol.includes('phone')) indexMap.phone = idx;
      if (lowerCol.includes('property')) indexMap.property = idx;
      if (lowerCol.includes('date')) indexMap.date = idx;
      if (lowerCol.includes('time')) indexMap.time = idx;
      if (lowerCol.includes('status')) indexMap.status = idx;
      if (lowerCol.includes('notes')) indexMap.notes = idx;
    });

    const issues = [];
    const createdBookings = [];

    // Parse data rows
    for (let i = 1; i < lines.length; i++) {
      try {
        const values = parseCSVLine(lines[i]);

        // Get required fields
        const name = values[indexMap.name]?.trim();
        const phone = values[indexMap.phone]?.trim();
        const propertyTitle = values[indexMap.property]?.trim();

        if (!name || !phone || !propertyTitle) {
          issues.push(`Row ${i + 1}: Missing required fields`);
          continue;
        }

        // Find property by title (or create placeholder if not found)
        let property = await Property.findOne({ title: propertyTitle });
        if (!property) {
          issues.push(`Row ${i + 1}: Property "${propertyTitle}" not found - using property reference`);
        }

        // Create booking
        const booking = new Booking({
          userName: name,
          userEmail: values[indexMap.email]?.trim() || '',
          userPhone: phone,
          propertyTitle,
          propertyId: property?._id || null,
          date: values[indexMap.date]
            ? new Date(values[indexMap.date].trim())
            : new Date(),
          timeSlot: values[indexMap.time]?.trim() || 'Not specified',
          status: values[indexMap.status]?.trim() || 'Pending',
          notes: values[indexMap.notes]?.trim() || '',
        });

        // Calculate score and priority
        booking.score = calculateLeadScore(booking);
        booking.priority = determinePriority(booking.score);

        await booking.save();
        createdBookings.push(booking._id);
      } catch (error) {
        issues.push(`Row ${i + 1}: ${error.message}`);
      }
    }

    res.status(201).json({
      message: `Successfully imported ${createdBookings.length} bookings`,
      imported: createdBookings.length,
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
      'Date',
      'Time Slot',
      'Status',
      'Notes',
    ];

    // Sample data row
    const sampleData = [
      ['John Doe', 'john@example.com', '1234567890', 'Modern Apartment', '2024-04-15', '10:00 AM', 'Pending', 'Interested in seeing'],
    ];

    const csv = [headers.join(','), ...sampleData.map(row => row.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="import-template.csv"');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get export statistics
export const getExportStats = async (req, res) => {
  try {
    const companyFilter = { companyId: req.companyId };
    
    const totalBookings = await Booking.countDocuments(companyFilter);
    const byStatus = await Booking.aggregate([
      { $match: companyFilter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const byPriority = await Booking.aggregate([
      { $match: companyFilter },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      total: totalBookings,
      byStatus: Object.fromEntries(byStatus.map(s => [s._id, s.count])),
      byPriority: Object.fromEntries(byPriority.map(p => [p._id, p.count])),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
