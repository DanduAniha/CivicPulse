const express = require('express');
const { body, validationResult } = require('express-validator');
const { rateLimit } = require('express-rate-limit');

const {
    register,
    login,
    getMe
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: 'Too many attempts. Try again later.'
    }
});

const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array().map(error => ({
                field: error.path,
                message: error.msg
            }))
        });
    }

    next();
};

router.post(
    '/register',
    authLimiter,
    [
        body('name').isString().bail().trim()
            .isLength({ min: 2, max: 50 }),

        body('email').isString().bail().trim().isEmail(),

        body('password').isString().bail()
            .isLength({ min: 8 })
            .custom(value => Buffer.byteLength(value, 'utf8') <= 72)
    ],
    validate,
    register
);

router.post(
    '/login',
    authLimiter,
    [
        body('email').isString().bail().trim().isEmail(),
        body('password').isString().bail().notEmpty()
            .custom(value => Buffer.byteLength(value, 'utf8') <= 72)
    ],
    validate,
    login
);

router.get('/me', protect, getMe);

module.exports = router;