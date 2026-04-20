import Property from '../models/Property.js';
import mongoose from 'mongoose';
import { checkCompanyAccess } from '../middleware/auth.js';

const parsePrice = (priceValue = '') => {
  const cleaned = String(priceValue).replace(/[^\d.]/g, '');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
};

/**
 * GET ALL PROPERTIES (Multi-Tenant: filtered by companyId)
 */
export const getAllProperties = async (req, res) => {
  try {
    const { location, type, bedrooms, minPrice, maxPrice, sort } = req.query;

    const query = {};

    // IMPORTANT: Filter by companyId for multi-tenancy
    if (req.companyId) {
      query.companyId = req.companyId;
    }

    if (type) {
      query.type = type;
    }

    if (location) {
      query.location = { $regex: String(location), $options: 'i' };
    }

    if (bedrooms) {
      query.bedrooms = Number(bedrooms);
    }

    let properties = await Property.find(query);

    if (minPrice || maxPrice) {
      const min = minPrice ? Number(minPrice) : 0;
      const max = maxPrice ? Number(maxPrice) : Number.MAX_SAFE_INTEGER;
      properties = properties.filter(property => {
        const propertyPrice = parsePrice(property.price);
        return propertyPrice >= min && propertyPrice <= max;
      });
    }

    if (sort === 'priceAsc') {
      properties.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
    } else if (sort === 'priceDesc') {
      properties.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
    } else if (sort === 'oldest') {
      properties.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else {
      properties.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET PROPERTY BY ID (Multi-Tenant: verify access)
 */
export const getPropertyById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid property id' });
    }

    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // IMPORTANT: Check company access if companyId exists
    if (req.companyId && !checkCompanyAccess(property, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Property does not belong to your company' });
    }

    res.json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * CREATE PROPERTY (Multi-Tenant: auto-assign companyId)
 * Supports file uploads via multer middleware
 */
export const createProperty = async (req, res) => {
  try {
    const { title, type, price, location, bedrooms, bathrooms, sqft, description, features, phone, area } = req.body;

    if (!title || !type || !price || !location || !sqft || !description || !phone) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Extract image URLs from uploaded files
    const images = req.files ? req.files.map(file => file.path) : [];

    const property = new Property({
      title,
      type,
      price,
      location,
      bedrooms,
      bathrooms,
      sqft,
      description,
      features: features ? (typeof features === 'string' ? JSON.parse(features) : features) : [],
      phone,
      area: area || '',
      images: images,
      companyId: req.companyId || null, // IMPORTANT: Auto-assign companyId
    });

    await property.save();
    res.status(201).json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * UPDATE PROPERTY (Multi-Tenant: verify access)
 */
export const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(property, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Property does not belong to your company' });
    }

    const updatedProperty = await Property.findByIdAndUpdate(
      req.params.id,
      { ...req.body, companyId: property.companyId }, // Prevent companyId change
      { new: true, runValidators: true }
    );

    res.json(updatedProperty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * DELETE PROPERTY (Multi-Tenant: verify access)
 */
export const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(property, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Property does not belong to your company' });
    }

    await Property.findByIdAndDelete(req.params.id);
    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET PROPERTIES BY TYPE (Multi-Tenant: filter by companyId)
 */
export const getPropertiesByType = async (req, res) => {
  try {
    const { type } = req.params;
    const query = { type };

    if (req.companyId) {
      query.companyId = req.companyId;
    }

    const properties = await Property.find(query);
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET PROPERTIES BY AREA (Multi-Tenant: filter by companyId)
 */
export const getPropertiesByArea = async (req, res) => {
  try {
    const { area } = req.params;
    const query = { area };

    if (req.companyId) {
      query.companyId = req.companyId;
    }

    const properties = await Property.find(query);
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * UPLOAD/UPDATE PROPERTY IMAGES (Multi-Tenant: verify access)
 */
export const uploadPropertyImages = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid property id' });
    }

    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(property, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Property does not belong to your company' });
    }

    // Extract uploaded image URLs
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No images provided' });
    }

    const newImageUrls = req.files.map(file => file.path);

    // Append new images to existing images
    const updatedImages = [...(property.images || []), ...newImageUrls];

    const updatedProperty = await Property.findByIdAndUpdate(
      req.params.id,
      { images: updatedImages },
      { new: true, runValidators: true }
    );

    res.json(updatedProperty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * DELETE PROPERTY IMAGE (Multi-Tenant: verify access)
 */
export const deletePropertyImage = async (req, res) => {
  try {
    const { id, imageUrl } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid property id' });
    }

    const property = await Property.findById(id);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // IMPORTANT: Verify company access
    if (req.companyId && !checkCompanyAccess(property, req.companyId)) {
      return res.status(403).json({ message: 'Access denied: Property does not belong to your company' });
    }

    // Remove image URL from array
    const updatedImages = property.images.filter(img => img !== decodeURIComponent(imageUrl));

    const updatedProperty = await Property.findByIdAndUpdate(
      id,
      { images: updatedImages },
      { new: true, runValidators: true }
    );

    res.json(updatedProperty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
