const express = require('express');
const { query, validationResult } = require('express-validator');

const { listAdminComplaints } = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES } = require('../models/Complaint');

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      errors: errors.array().map((error) => ({
        field: (error.path || '').replace(/^query\./, ''),
        message: error.msg,
      })),
    });
  }
  next();
};

router.use(protect, authorize('admin'));

router.get(
  '/complaints',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
    query('category').optional().isIn(COMPLAINT_CATEGORIES),
    query('status').optional().isIn(COMPLAINT_STATUSES),
    query('search').optional().isString().trim().isLength({ max: 100 }),
  ],
  validate,
  listAdminComplaints
);

module.exports = router;
