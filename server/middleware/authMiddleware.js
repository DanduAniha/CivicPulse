const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Authentication required'
        });
    }

    let decoded;

    try {
        const token = header.split(' ')[1];
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }

    try {
        const user = await User.findById(decoded.id)
            .select('-password');

        if (!user || user.status !== 'active') {
            return res.status(401).json({
                message: 'User unavailable'
            });
        }

        req.user = user;
        next();

    } catch (error) {
        next(error);
    }
};

exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'Access denied'
            });
        }

        next();
    };
};