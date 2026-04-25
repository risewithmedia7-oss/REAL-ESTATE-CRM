import express from 'express';
import {
  getAllProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getPropertiesByType,
  getPropertiesByArea,
  uploadPropertyImages,
  deletePropertyImage,
} from '../controllers/propertyController.js';
import { authenticate, authenticateOptional, requireActiveCompany, requireAdmin, requireCompanyAccess } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createPropertySchema, updatePropertySchema } from '../middleware/validate.js';
import { uploadPropertyImages as uploadPropertyImagesMiddleware, handleUploadError } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// ════════════════════════════════════════════════════════════
// PUBLIC ROUTES (No authentication required)
// ════════════════════════════════════════════════════════════
router.get('/', authenticateOptional, getAllProperties);
router.get('/type/:type', authenticateOptional, getPropertiesByType);
router.get('/area/:area', authenticateOptional, getPropertiesByArea);
router.get('/:id', authenticateOptional, getPropertyById);

// ════════════════════════════════════════════════════════════
// PROTECTED ROUTES (Authenticated - admin only)
// ════════════════════════════════════════════════════════════
// Create property with image upload
router.post(
  '/',
  authenticate,
  requireCompanyAccess,
  requireActiveCompany,
  requireAdmin,
  uploadPropertyImagesMiddleware,
  validate(createPropertySchema),
  handleUploadError,
  createProperty
);

router.put(
  '/:id',
  authenticate,
  requireCompanyAccess,
  requireActiveCompany,
  requireAdmin,
  uploadPropertyImagesMiddleware,
  handleUploadError,
  updateProperty
);
router.delete('/:id', authenticate, requireCompanyAccess, requireActiveCompany, requireAdmin, deleteProperty);

// Image management routes
// Upload new images to existing property
router.post(
  '/:id/images',
  authenticate,
  requireCompanyAccess,
  requireActiveCompany,
  requireAdmin,
  uploadPropertyImagesMiddleware,
  handleUploadError,
  uploadPropertyImages
);

// Delete specific image from property
router.delete(
  '/:id/images/:imageUrl',
  authenticate,
  requireCompanyAccess,
  requireActiveCompany,
  requireAdmin,
  deletePropertyImage
);

export default router;
