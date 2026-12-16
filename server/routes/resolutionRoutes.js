const express = require('express');

const {
  updateOfficerStatus,
  confirmResolution,
  getAnalytics,
} = require('../controllers/resolutionController');

const {
  protect,
  authorize,
} = require('../middleware/authMiddleware');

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

module.exports = router;