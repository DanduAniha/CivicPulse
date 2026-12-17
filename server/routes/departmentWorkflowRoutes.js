const express = require('express');

const {
  assignDepartment,
  getAssignedComplaints,
} = require('../controllers/departmentWorkflowController');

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
  '/:id/assign',
  protect,
  authorize('admin'),
  validateId,
  assignDepartment
);

router.get(
  '/assigned',
  protect,
  authorize('departmentOfficer'),
  getAssignedComplaints
);

module.exports = router;
