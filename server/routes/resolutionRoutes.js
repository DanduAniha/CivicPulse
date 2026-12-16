const express = require('express');

const {
  updateOfficerStatus,
  confirmResolution,
  getAnalytics,
  getFeedback,
  submitFeedback,
} = require('../controllers/resolutionController');

const {
  protect,
  authorize,
} = require('../middleware/authMiddleware');

const { uploadComplaintPhotos } = require('../middleware/uploadMiddleware');

const router = express.Router();

function validateId(req, res, next) {
  if (!/^[a-fA-F0-9]{24}$/.test(req.params.id)) {
    return res.status(400).json({
      message: 'Invalid complaint ID',
    });
  }

  next();
}

router.patch(
  '/:id/status',
  protect,
  authorize('departmentOfficer'),
  validateId,
  uploadComplaintPhotos,
  updateOfficerStatus
);

router.patch(
  '/:id/confirm',
  protect,
  authorize('citizen'),
  validateId,
  confirmResolution
);

router.get(
  '/analytics',
  protect,
  authorize('admin'),
  getAnalytics
);

router.get(
  '/:id/feedback',
  protect,
  authorize('citizen', 'departmentOfficer'),
  validateId,
  getFeedback
);

router.patch(
  '/:id/feedback',
  protect,
  authorize('citizen'),
  validateId,
  submitFeedback
);

module.exports = router;