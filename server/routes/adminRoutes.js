const express = require('express');
const { body, param, validationResult } = require('express-validator');

const {
    createOfficer,
    getOfficers,
    updateOfficerStatus
} = require('../controllers/adminController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

const departments = [
    'roads',
    'sanitation',
    'water',
    'streetlights',
    'drainage'
];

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

router.use(protect, authorize('admin'));

router.post(
    '/officers',
    [
        body('name').isString().bail().trim()
            .isLength({ min: 2, max: 50 }),

        body('email').isString().bail().trim().isEmail(),

        body('password').isString().bail()
            .isLength({ min: 12 })
            .withMessage('Officer passwords must have at least 12 characters')
            .matches(/[A-Z]/)
            .withMessage('Password must contain an uppercase letter')
            .matches(/[a-z]/)
            .withMessage('Password must contain a lowercase letter')
            .matches(/[0-9]/)
            .withMessage('Password must contain a number')
            .matches(/[^A-Za-z0-9\s]/)
            .withMessage('Password must contain a special character')
            .custom(value => Buffer.byteLength(value, 'utf8') <= 72)
            .withMessage('Password exceeds maximum length'),

        body('department').isIn(departments)
    ],
    validate,
    createOfficer
);

router.get('/officers', getOfficers);

router.patch(
    '/officers/:id/status',
    [
        param('id').isMongoId(),
        body('status').isIn(['active', 'inactive'])
    ],
    validate,
    updateOfficerStatus
);

module.exports = router;