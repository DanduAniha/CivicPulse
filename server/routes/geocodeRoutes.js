const express = require('express');
const { query, validationResult } = require('express-validator');
const { rateLimit } = require('express-rate-limit');

const { protect } = require('../middleware/authMiddleware');
const { reverseGeocode } = require('../utils/geocode');

const router = express.Router();

// GET /api/geocode/reverse?lat=..&lng=.. — authenticated only.
// Proxies Nominatim so the User-Agent/contact is controlled server-side,
// requests are throttled + cached, and attribution is returned with results.
router.get(
  '/reverse',
  protect,
  rateLimit({ windowMs: 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }),
  [
    query('lat').isFloat({ min: -90, max: 90 }).withMessage('lat must be between -90 and 90'),
    query('lng').isFloat({ min: -180, max: 180 }).withMessage('lng must be between -180 and 180'),
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }
    next();
  },
  async (req, res) => {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    const address = await reverseGeocode(lat, lng);
    if (!address) {
      return res.json({ status: 'success', address: null, attribution: '© OpenStreetMap contributors' });
    }
    res.json({ status: 'success', address, attribution: '© OpenStreetMap contributors' });
  }
);

module.exports = router;
