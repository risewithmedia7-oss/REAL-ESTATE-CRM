import express from 'express';
import multer from 'multer';
import {
  exportBookingsCSV,
  importBookingsCSV,
  getImportTemplate,
  getExportStats,
} from '../controllers/importExportController.js';
import {
  authenticate,
  requireActiveCompany,
  requireAdmin,
  requireCompanyAccess,
} from '../middleware/auth.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.use(authenticate);
router.use(requireCompanyAccess);
router.use(requireActiveCompany);
router.use(requireAdmin);

// Export routes
router.get('/export/bookings', exportBookingsCSV);
router.get('/export/stats', getExportStats);
router.get('/import/template', getImportTemplate);

// Import routes
router.post('/import/bookings', upload.single('file'), importBookingsCSV);

export default router;
