import Contact from '../models/Contact.js';
import Deal from '../models/Deal.js';
import Property from '../models/Property.js';
import User from '../models/User.js';
import { assertUsageWithinPlan } from '../services/planService.js';
import { sendPaginatedSuccess, sendSuccess } from '../utils/response.js';
import {
  assertCompanyMemberAccess,
  assertTenantAccess,
  assertValidObjectId,
  buildTenantQuery,
} from '../utils/tenant.js';

const getContactNameParts = (payload) => {
  if (payload.firstName || payload.lastName) {
    return {
      firstName: payload.firstName || 'Unknown',
      lastName: payload.lastName || 'Contact',
    };
  }

  const parts = String(payload.name || '').trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || 'Unknown',
    lastName: parts.slice(1).join(' ') || 'Contact',
  };
};

const serializeContact = (contact) => ({
  ...contact,
  name: `${contact.firstName} ${contact.lastName}`.trim(),
  type: contact.contactType,
});

export const createContact = async (req, res, next) => {
  try {
    const { email, phone, source, budget, propertyType, address, preferredLocation, notes, tags } =
      req.body;
    const { firstName, lastName } = getContactNameParts(req.body);
    const contactType = req.body.contactType || req.body.type || 'Buyer';

    if (!email || !phone) {
      return res.status(400).json({ message: 'Email and phone are required' });
    }

    await assertUsageWithinPlan(req.companyId, 'contacts');

    const existingContact = await Contact.findOne({
      companyId: req.companyId,
      email: email.toLowerCase(),
    });

    if (existingContact) {
      return res.status(400).json({ message: 'Contact with this email already exists' });
    }

    const contact = new Contact({
      firstName,
      lastName,
      email,
      phone,
      contactType,
      source: source || 'Other',
      companyId: req.companyId,
      status: 'New',
      engagementLevel: 'Cold',
      budget,
      propertyType: propertyType || [],
      address: address || {},
      preferredLocation: preferredLocation || [],
      notes,
      tags: tags || [],
    });

    await contact.save();

    return res.status(201).json({
      message: 'Contact created successfully',
      contact: serializeContact(contact.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const getAllContacts = async (req, res, next) => {
  try {
    const { status, contactType, engagementLevel, source, page = 1, limit = 20, search } =
      req.query;

    const query = buildTenantQuery(req.companyId);
    if (status) query.status = status;
    if (contactType) query.contactType = contactType;
    if (engagementLevel) query.engagementLevel = engagementLevel;
    if (source) query.source = source;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [contacts, total] = await Promise.all([
      Contact.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Contact.countDocuments(query),
    ]);

    return sendPaginatedSuccess(
      res,
      contacts.map((contact) => serializeContact(contact.toObject())),
      total,
      pageNum,
      limitNum,
      'Contacts retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

export const getContactById = async (req, res, next) => {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'contact id');

    const contact = await Contact.findById(id);
    assertTenantAccess(contact, req.companyId, 'Access denied');

    const deals = await Deal.find({
      contactId: contact._id,
      companyId: req.companyId,
    }).select('dealName dealStage dealValue dealStatus');

    return sendSuccess(res, 200, 'Contact retrieved successfully', {
      contact: serializeContact(contact.toObject()),
      dealCount: deals.length,
      deals,
    });
  } catch (error) {
    next(error);
  }
};

export const updateContact = async (req, res, next) => {
  try {
    const { id } = req.params;
    const contact = await Contact.findById(id);
    assertTenantAccess(contact, req.companyId, 'Access denied');

    const allowedFields = [
      'firstName',
      'lastName',
      'phone',
      'alternatePhone',
      'contactType',
      'address',
      'preferredLocation',
      'company',
      'designation',
      'budget',
      'propertyType',
      'status',
      'notes',
      'tags',
      'communicationPreference',
      'nextFollowUpDate',
      'source',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        contact[field] = req.body[field];
      }
    }

    if (req.body.name !== undefined) {
      const { firstName, lastName } = getContactNameParts(req.body);
      contact.firstName = firstName;
      contact.lastName = lastName;
    }
    if (req.body.type !== undefined) {
      contact.contactType = req.body.type;
    }
    if (req.body.email !== undefined) {
      contact.email = req.body.email.toLowerCase();
    }

    contact.lastInteractionAt = new Date();
    contact.updateEngagementLevel();
    await contact.save();

    return sendSuccess(res, 200, 'Contact updated successfully', {
      contact: serializeContact(contact.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const logInteraction = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { interactionType, notes } = req.body;

    const contact = await Contact.findById(id);
    assertTenantAccess(contact, req.companyId, 'Access denied');

    contact.lastInteractionAt = new Date();
    contact.lastInteractionType = interactionType || 'note';
    if (notes) {
      contact.notes = `${contact.notes ? `${contact.notes}\n` : ''}[${new Date().toISOString()}] ${
        interactionType || 'interaction'
      }: ${notes}`;
    }

    contact.updateEngagementLevel();
    await contact.save();

    return sendSuccess(res, 200, 'Interaction logged successfully', {
      contact: serializeContact(contact.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const getContactsByEngagement = async (req, res, next) => {
  try {
    const { engagementLevel } = req.params;
    const contacts = await Contact.find(
      buildTenantQuery(req.companyId, { engagementLevel })
    ).sort({ lastInteractionAt: -1 });

    return sendSuccess(res, 200, 'Contacts retrieved successfully', {
      engagementLevel,
      count: contacts.length,
      contacts: contacts.map((contact) => serializeContact(contact.toObject())),
    });
  } catch (error) {
    next(error);
  }
};

export const convertToDeal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { dealName, dealValue, propertyId, assignedTo, expectedClosingDate, notes } = req.body;

    const contact = await Contact.findById(id);
    assertTenantAccess(contact, req.companyId, 'Access denied');

    if (!dealName || !dealValue || !propertyId || !assignedTo) {
      return res.status(400).json({
        message: 'Missing required fields: dealName, dealValue, propertyId, assignedTo',
      });
    }

    await assertUsageWithinPlan(req.companyId, 'deals');

    const [property, employee] = await Promise.all([
      Property.findById(propertyId),
      User.findById(assignedTo),
    ]);

    assertTenantAccess(property, req.companyId, 'Property access denied');
    assertCompanyMemberAccess(employee, req.companyId, ['employee'], 'Assigned employee access denied');

    const deal = new Deal({
      dealName,
      dealValue,
      propertyId,
      contactId: contact._id,
      assignedTo,
      expectedClosingDate,
      companyId: req.companyId,
      dealStage: 'Contacted',
      dealStatus: 'Active',
      source: contact.source,
      notes,
      lastInteractionAt: new Date(),
      stageHistory: [
        {
          stage: 'Contacted',
          changedAt: new Date(),
          changedBy: req.user.id,
        },
      ],
    });

    deal.calculateLeadScore();
    await deal.save();

    contact.status = 'Converted';
    contact.deals = contact.deals || [];
    if (!contact.deals.find((dealId) => String(dealId) === String(deal._id))) {
      contact.deals.push(deal._id);
    }
    await contact.save();

    return sendSuccess(res, 200, 'Contact converted to deal successfully', { deal });
  } catch (error) {
    next(error);
  }
};

export const deleteContact = async (req, res, next) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findById(id);
    assertTenantAccess(contact, req.companyId, 'Access denied');

    await Contact.findByIdAndDelete(id);
    return sendSuccess(res, 200, 'Contact deleted successfully');
  } catch (error) {
    next(error);
  }
};

export default {
  createContact,
  getAllContacts,
  getContactById,
  updateContact,
  logInteraction,
  getContactsByEngagement,
  convertToDeal,
  deleteContact,
};
