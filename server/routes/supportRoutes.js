const express = require('express');

const {
  getSupport,
  addSupport,
  removeSupport,
} = require('../controllers/supportController');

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

router
  .route('/:id/support')
  .all(protect, authorize('citizen'), validateId)
  .get(getSupport)
  .put(addSupport)
  .delete(removeSupport);

module.exports = router;