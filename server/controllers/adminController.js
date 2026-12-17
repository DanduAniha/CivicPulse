const User = require('../models/User');
const bcrypt = require('bcryptjs');

exports.createOfficer = async (req, res, next) => {
    try {
        const { name, email, password, department } = req.body;

        const existing = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existing) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const officer = await User.create({
            name,
            email,
            password: hashedPassword,
            department,
            role: 'departmentOfficer',
            status: 'active'
        });

        res.status(201).json({
            message: 'Officer created successfully',
            officer: {
                id: officer._id,
                name: officer.name,
                email: officer.email,
                department: officer.department,
                role: officer.role,
                status: officer.status
            }
        });

    } catch (error) {
        next(error);
    }
};

exports.getOfficers = async (req, res, next) => {
    try {
        const officers = await User.find({
            role: 'departmentOfficer'
        }).select('-password').sort({ createdAt: -1 });

        res.json({ officers });

    } catch (error) {
        next(error);
    }
};

exports.updateOfficerStatus = async (req, res, next) => {
    try {
        const officer = await User.findOneAndUpdate(
            {
                _id: req.params.id,
                role: 'departmentOfficer'
            },
            {
                $set: { status: req.body.status }
            },
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!officer) {
            return res.status(404).json({
                message: 'Officer not found'
            });
        }

        res.json({
            message: 'Officer status updated',
            officer
        });

    } catch (error) {
        next(error);
    }
};