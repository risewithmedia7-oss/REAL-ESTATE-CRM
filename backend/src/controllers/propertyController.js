import Property from '../models/Property.js';
import mongoose from 'mongoose';
import { checkCompanyAccess } from '../middleware/auth.js';

/**
 * GET ALL PROPERTIES (Multi-Tenant: filtered by companyId)
 */
export const getAllProperties = async (req, res) => {
  try {
    const { location, type, bedrooms, minPrice, maxPrice, sort, search } = req.query;

    const query = {};

    // 1. Multi-Tenant context
    if (req.companyId) {
      query.companyId = req.companyId;
    }

    // 2. Filters
    if (type) query.type = type;
    if (bedrooms) query.bedrooms = Number(bedrooms);
    if (location) query.location = { $regex: String(location), $options: 'i' };
    
    // 3. Search (Global)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // 4. Price Range (Native MongoDB range query)
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // 5. Sorting
    const sortObj = {};
    if (sort === 'priceAsc') sortObj.price = 1;
    else if (sort === 'priceDesc') sortObj.price = -1;
    else if (sort === 'oldest') sortObj.createdAt = 1;
    else sortObj.createdAt = -1;

    const properties = await Property.find(query).sort(sortObj);

    return res.status(200).json(properties);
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

    const updateData = { ...req.body };
    
    // Handle existing images if provided (as JSON string or array)
    let currentImages = property.images || [];
    if (updateData.images) {
      try {
        currentImages = typeof updateData.images === 'string' ? JSON.parse(updateData.images) : updateData.images;
      } catch (e) {
        // Keep existing if parse fails
      }
    }

    // Handle new images if uploaded
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => file.path);
      updateData.images = [...currentImages, ...newImages];
    } else {
      updateData.images = currentImages;
    }

    // Ensure companyId is not changed
    updateData.companyId = property.companyId;

    // Handle features if present as string
    if (updateData.features && typeof updateData.features === 'string') {
      try {
        updateData.features = JSON.parse(updateData.features);
      } catch (e) {
        // Keep as is or handle error
      }
    }

    const updatedProperty = await Property.findByIdAndUpdate(
      req.params.id,
      updateData,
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
