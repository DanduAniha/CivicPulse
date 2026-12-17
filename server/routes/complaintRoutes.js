const express = require('express');
const { body, query, param, validationResult } = require('express-validator');
const { rateLimit } = require('express-rate-limit');

const {
  checkDuplicates,
  createComplaint,
  listComplaints,
  listMyComplaints,
  listAdminComplaints,
  getComplaint,
} = require('../controllers/complaintController');

const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadComplaintPhotos } = require('../middleware/uploadMiddleware');
const { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES } = require('../models/Complaint');

const router = express.Router();

const createLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many submissions. Try again later.' },
});

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      errors: errors.array().map((error) => ({
        field: (error.path || '').replace(/^body\./, ''),
        message: error.msg,
      })),
    });
  }
  next();
};

const complaintFields = [
  body('title').isString().bail().trim().isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),
  body('description').isString().bail().trim().isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('category').isIn(COMPLAINT_CATEGORIES)
    .withMessage('Please select a valid complaint category'),
  body('addressLine').optional().isString().trim().isLength({ max: 200 }),
  body('locality').optional().isString().trim().isLength({ max: 100 }),
  body('city').optional().isString().trim().isLength({ max: 100 }),
  body('landmark').optional().isString().trim().isLength({ max: 200 }),
];

const listValidators = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('category').optional().isIn(COMPLAINT_CATEGORIES),
  query('status').optional().isIn(COMPLAINT_STATUSES),
  query('search').optional().isString().trim().isLength({ max: 100 }),
];

// Duplicate check — citizens only, JSON body (no files involved).
router.post(
  '/duplicates/check',
  protect,
  authorize('citizen'),
  createLimiter,
  complaintFields,
  validate,
  checkDuplicates
);

// Create complaint — multipart/form-data with optional `photos` files.
router.post(
  '/',
  protect,
  authorize('citizen'),
  createLimiter,
  uploadComplaintPhotos,
  complaintFields,
  validate,
  createComplaint
);

router.get('/mine', protect, authorize('citizen'), listValidators, validate, listMyComplaints);
router.get('/admin', protect, authorize('admin'), listValidators, validate, listAdminComplaints);
router.get('/', protect, listValidators, validate, listComplaints);
router.get(
  '/:id',
  protect,
  param('id').isMongoId().withMessage('Invalid complaint id'),
  validate,
  getComplaint
);

router.use(require('./supportRoutes'));
router.use('/workflow', require('./departmentWorkflowRoutes'));
router.use('/resolution', require('./resolutionRoutes'));
module.exports = router;
